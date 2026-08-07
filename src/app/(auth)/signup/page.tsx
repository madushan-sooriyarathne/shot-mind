import { SignupForm } from "@components/auth/signup-form";
import Link from "next/link";

export default function SignupPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-6 bg-porcelain">
      <div className="w-full max-w-md p-8 sm:p-10 bg-pure-white border border-mist shadow-xl rounded-3xl flex flex-col items-center">
        <div className="w-12 h-12 rounded-2xl plasma-gradient-bg flex items-center justify-center text-pure-white font-bold text-2xl shadow-sm mb-4">
          S
        </div>
        <h1 className="text-2xl font-bold text-ink-black text-center tracking-tight mb-1">
          Create an Account
        </h1>
        <p className="text-sm text-stone text-center mb-6">
          Get started with ShotMind screenshot vault
        </p>
        <SignupForm />
        <p className="mt-6 text-center text-sm text-stone">
          Already have an account?{" "}
          <Link href="/login" className="text-voltage-magenta font-semibold hover:underline">
            Login
          </Link>
        </p>
      </div>
    </main>
  );
}
