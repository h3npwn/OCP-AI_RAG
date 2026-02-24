import { Suspense } from "react";
import { LoginForm } from "@/components/login-register/login-form";

function LoginFormFallback() {
  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-black">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<LoginFormFallback />}>
      <LoginForm />
    </Suspense>
  );
}