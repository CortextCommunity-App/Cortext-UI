import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import type { UserRole } from "@/types/auth";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:8080/api/v1";

function normalizeUserRole(role: unknown): UserRole {
  const r = String(role ?? "").toLowerCase();
  if (r.includes("admin")) return "admin";
  if (r.includes("instructor")) return "instructor";
  return "student";
}

export const { handlers, signIn, signOut, auth } = NextAuth({
  trustHost: true,
  secret:
    process.env.AUTH_SECRET ||
    process.env.NEXTAUTH_SECRET ||
    "47074940d44b7bf2ac006246aa62bf22356dcef7392846764131330c5c36cd39",
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: "/login",
  },
  providers: [
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const email = String(credentials?.email ?? "").trim();
        const password = String(credentials?.password ?? "");

        try {
          const res = await fetch(`${API_BASE_URL}/auth/login`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ email, password }),
          });

          if (!res.ok) {
            return null;
          }

          const responseData = await res.json();
          const authData = responseData?.payload || responseData?.data || responseData;

          if (!authData || !authData.user) {
            return null;
          }

          const user = authData.user;
          const fullName =
            [user.firstName, user.lastName].filter(Boolean).join(" ") ||
            user.username ||
            user.name ||
            email;

          const mappedRole: UserRole = normalizeUserRole(user.role);

          return {
            id: String(user.id),
            name: fullName,
            email: user.email,
            role: mappedRole,
            image: user.avatarUrl || user.image || null,
            title:
              user.title ||
              (mappedRole === "admin"
                ? "Platform Administrator"
                : "Community Member"),
          };
        } catch (error) {
          console.error("Spring Boot API authentication failure in NextAuth authorize:", error);
          return null;
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
        token.image = user.image ?? null;
        token.title = user.title ?? null;
      }

      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        if (typeof token.id === "string") {
          session.user.id = token.id;
        }
        session.user.name = session.user.name ?? null;
        session.user.image = token.image ?? session.user.image ?? null;
        session.user.role = token.role ?? "student";
        session.user.title = token.title ?? null;
      }

      return session;
    },
  },
});
