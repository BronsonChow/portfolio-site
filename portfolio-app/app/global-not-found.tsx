import type { Metadata } from "next";
import RootLayout from "./(projects)/layout";

export const metadata: Metadata = {
  title: "Page Not Found",
};

export default function GlobalNotFound() {
  return (
    <RootLayout>
      <main className="mx-auto flex w-full max-w-content-width flex-1 flex-col items-center justify-center">
        <h1 className="text-not-found-title leading-tight noto-page-title tracking-tight">404</h1>
        <p className="text-muted-foreground">This page could not be found.</p>
      </main>
    </RootLayout>
  );
}
