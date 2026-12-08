import { Suspense } from "react";
import "./globals.css";
import AppLayout from "@/components/shared/AppLayout";

export const metadata = {
  title: "BuildTrack AI",
  description: "Smart Construction Management System",
};

function LoadingLayout() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50">
      <div className="text-center">
        <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-emerald-200 border-t-emerald-600" />

        <p className="mt-4 text-sm font-medium text-slate-600">
          Loading BuildTrack AI...
        </p>
      </div>
    </div>
  );
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="antialiased">
        <Suspense fallback={<LoadingLayout />}>
          <AppLayout>
            {children}
          </AppLayout>
        </Suspense>
      </body>
    </html>
  );
}