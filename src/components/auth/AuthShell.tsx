import type { ReactNode } from "react";
import { AuthBrandPanel } from "./AuthBrandPanel";

type AuthShellProps = {
  children: ReactNode;
};

export function AuthShell({ children }: AuthShellProps) {
  return (
    <main className="min-h-screen bg-white lg:h-screen lg:overflow-hidden">
      <div className="min-h-screen bg-white lg:grid lg:h-screen lg:grid-cols-2 lg:overflow-hidden">
        <AuthBrandPanel />
        <section className="flex min-h-screen items-center justify-center bg-white px-4 py-8 sm:px-8 lg:h-screen lg:min-h-0 lg:overflow-hidden lg:px-14 xl:px-16">
          <div className="mx-auto w-full max-w-xl">{children}</div>
        </section>
      </div>
    </main>
  );
}
