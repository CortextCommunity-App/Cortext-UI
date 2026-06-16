import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { findMockUserByCredentials } from "@/lib/mock-users";

export const { handlers, signIn, signOut, auth } = NextAuth({
  secret: process.env.AUTH_SECRET ?? "cortex-community-dev-secret",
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
        const email = String(credentials?.email ?? "");
        const password = String(credentials?.password ?? "");

        // TODO: Replace mock credential lookup with Spring Boot API call later.
        // Expected future backend:
        // POST /api/auth/login
        // Response: { user: { id, name, email, role }, accessToken, refreshToken }
        const user = findMockUserByCredentials(email, password);

        if (!user) {
          return null;
        }

        return {
          id: user.id,
          name: user.fullName,
          email: user.email,
          role: user.role,
          image: user.profileImageUrl || null,
          title: user.title,
        };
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
