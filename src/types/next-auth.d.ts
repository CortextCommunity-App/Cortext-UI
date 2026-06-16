import "next-auth";
import "next-auth/jwt";
import type { UserRole } from "@/types/auth";

declare module "next-auth" {
  interface User {
    id: string;
    role: UserRole;
    title?: string | null;
    image?: string | null;
  }

  interface Session {
    user: {
      id?: string | null;
      name?: string | null;
      email?: string | null;
      image?: string | null;
      role: UserRole;
      title?: string | null;
    };
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id?: string;
    role?: UserRole;
    title?: string | null;
    image?: string | null;
  }
}
