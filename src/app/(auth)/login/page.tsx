"use client"

import SignInButton from "../../../components/pages/login/SignInButton";
import handleLogin from "@/actions/handleLogin";
import { useActionState, useEffect } from "react"
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";

export default function LoginPage() {
  const router = useRouter();
  const { refresh } = useAuth()

  const [state, formAction, isPending] = useActionState(handleLogin, null);
  const inputClassName = "w-full px-4 py-3 rounded-lg text-slate-700 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all " 
  const normalInputBorders = "border border-slate-300";
  const errorInputBorders = "border border-red-500";

  useEffect(() => {
    if (state?.type === "success") {
      refresh();
      router.push("/");
    }
  }, [state?.type, refresh, router])

  return (
    <main className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
      <div className="animate-fade-up [animation-delay:200ms] max-w-md w-full bg-white rounded-2xl shadow-xl border border-slate-200 p-8">
        
        <div className="text-center mb-6">
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">
            Frida <span className="text-blue-600">2026</span>
          </h1>
          <p className="text-sm text-slate-500 mt-2">
            Access to the anonymized data repository
          </p>
        </div>

        {state?.type === "fail" && (
          <div className="flex items-center justify-center mb-6
            bg-red-500 rounded-lg p-2
            ">
            <p className="text-white text-center font-bold text-md">{state.error}</p>
          </div>
        )}
        
        <form
          action={formAction}
          className="space-y-6"
          noValidate
        >
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Institutional Email
            </label>
            <input 
              name="email"
              type="email"
              placeholder="researcher@institution.edu"
              className={
                state?.type === "fail" && state?.details?.email
                  ? inputClassName + errorInputBorders
                  : inputClassName + normalInputBorders
              }
            />
            {state?.type === "fail" && 
              state?.details?.email && (
              <p role="alert" className="text-red-500 text-sm">{state.details.email.errors[0]}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Password
            </label>
            <input
              name="password"
              type="password" 
              placeholder="••••••••"
              className={
                state?.type === "fail" && state?.details?.password
                  ? inputClassName + errorInputBorders
                  : inputClassName + normalInputBorders
            }
            />
            {state?.type === "fail" &&
            state?.details?.password && (
              <p role="alert" className="text-red-500 text-sm">{state.details.password.errors[0]}</p>
            )}
          </div>
          
          
          <SignInButton
            isPending={isPending}
          />

        </form>

        <div className="mt-6 text-center text-sm text-slate-500">
          Don&apos;t have an account? <a onClick={() => router.push("/register")} className="text-blue-600 font-semibold hover:underline hover:cursor-pointer">Sign up</a>
        </div>

      </div>
    </main>
  );
}