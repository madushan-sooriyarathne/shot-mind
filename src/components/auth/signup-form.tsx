"use client";

import { signupAction } from "@app/(auth)/actions";
import { Button } from "@components/ui/button";
import { useRouter } from "next/navigation";
import { useActionState, useEffect } from "react";

export function SignupForm() {
  const router = useRouter();
  const [state, formAction, isPending] = useActionState(signupAction, undefined);

  useEffect(() => {
    if (state?.success) {
      router.push("/");
    }
  }, [state, router]);

  return (
    <form action={formAction} className="flex flex-col gap-4 w-full">
      <div>
        <label
          htmlFor="email"
          className="block text-xs font-semibold uppercase tracking-wider text-stone mb-1.5"
        >
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          className="w-full px-4 py-2.5 bg-pure-white border border-mist rounded-2xl text-sm text-ink-black focus:outline-none focus:ring-2 focus:ring-voltage-magenta focus:border-transparent transition-all"
        />
      </div>
      <div>
        <label
          htmlFor="password"
          className="block text-xs font-semibold uppercase tracking-wider text-stone mb-1.5"
        >
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          minLength={6}
          className="w-full px-4 py-2.5 bg-pure-white border border-mist rounded-2xl text-sm text-ink-black focus:outline-none focus:ring-2 focus:ring-voltage-magenta focus:border-transparent transition-all"
        />
      </div>
      {state?.error && <p className="text-signal-red text-sm font-medium">{state.error}</p>}
      <Button type="submit" disabled={isPending} className="mt-2 w-full">
        {isPending ? "Signing up..." : "Sign Up"}
      </Button>
    </form>
  );
}
