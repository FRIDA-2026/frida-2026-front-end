"use client"

import SignInButton from "../../../components/pages/login/SignInButton";
import handleLogin from "@/actions/auth/handleLogin";
import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/components/ui/alerts/toastNotification/Toast";
import { useSearchParams } from "next/navigation";
import FormInputField from "@/components/ui/inputFields/FormInputField";
import { getSafeRedirect } from "@/lib/nav/getSafeRedirect";

export default function LoginClient() {
  const router = useRouter();
  const { refresh } = useAuth();
  const toast = useToast();
  const searchParams = useSearchParams()

  const [state, formAction, isPending] = useActionState(handleLogin, null);

  useEffect(() => {
    if(state?.type === "fail" && state?.error) {
      toast.error(state.error);
    }
    if (state?.type === "success") {
      toast.success("Login successful");
      refresh();
      router.refresh();
      const redirect = getSafeRedirect(searchParams.get('redirect') || '/');
      router.push(redirect);
    }
  }, [state, refresh, router, toast, searchParams])

  return (
    <main className="h-full flex items-center justify-center p-4">
      <div className="animate-fade-up [animation-delay:200ms] max-w-md w-full bg-white rounded-2xl shadow-xl border border-slate-200 p-8">
        <div className="text-center mb-6">
          <h1 className="text-3xl font-bold animate-fade-up [animation-delay:100ms] text-slate-900 tracking-tight">
            Frida <span className="text-blue-600">2026</span>
          </h1>
          <p className="text-sm text-slate-500 mt-2 animate-fade-up [animation-delay:150ms]">
            Access to the anonymized data repository
          </p>
        </div>

        <form action={formAction} className="space-y-6" noValidate>
          <FormInputField
            name="email"
            label="Institutional Email"
            type="email"
            autoComplete="email"
            inputMode="email"
            placeholder="name@institution.edu"
            required
            error={state?.type === "fail" && !!state?.details?.email}
            errorDetails={
              state?.type === "fail" && state?.details?.email
                ? state.details.email.errors[0]
                : undefined
            }
          />

          <div className="flex flex-col gap-2">
            <FormInputField
              name="password"
              label="Password"
              isSecret
              autoComplete="current-password"
              required
              error={state?.type === "fail" && !!state?.details?.password}
              errorDetails={
                state?.type === "fail" && state?.details?.password
                  ? state.details.password.errors[0]
                  : undefined
              }
            />
            <span className="w-fit">
              <button
                type="button"
                onClick={() => router.push("/recovery")}
                className="text-blue-600 hover:cursor-pointer hover:underline bg-transparent border-none p-0 font-inherit"
              >
                Forgot your password?
              </button>
            </span>
          </div>
          <SignInButton isPending={isPending} />
        </form>
      </div>
    </main>
  );
}
