"use client"

import handleLogin from "@/actions/auth";
import { useActionState } from "react"
import SignInButton from "../../../components/buttons/SignInButton";

export default function LoginPage() {
  const [state, formAction, isPending] = useActionState(handleLogin, null);
  const inputClassName = "w-full px-4 py-3 rounded-lg text-slate-700 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all " 
  const normalInputBorders = "border border-slate-300";
  const errorInputBorders = "border border-red-500"
  
  return (
    <main className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl border border-slate-200 p-8">
        
        <div className="text-center mb-6">
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">
            Frida <span className="text-blue-600">2026</span>
          </h1>
          <p className="text-sm text-slate-500 mt-2">
            Access to the anonymized data repository
          </p>
        </div>

        {state?.errors && (
          <div className="flex items-center justify-center mb-6
            bg-red-500 rounded-lg p-2
            ">
            <label className="text-white text-center font-bold text-md">{state.message}</label>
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
                typeof state?.errors !== "string" && state?.errors?.email?.errors[0]
                  ? inputClassName + errorInputBorders
                  : inputClassName + normalInputBorders
              }
            />
            {typeof state?.errors !== "string" && state?.errors?.email && (
              <label className="text-red-500 text-sm">{state.errors.email.errors[0]}</label>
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
                typeof state?.errors !== "string" && state?.errors?.password?.errors[0]
                  ? inputClassName + errorInputBorders
                  : inputClassName + normalInputBorders
              }
            />
            {typeof state?.errors !== "string" && state?.errors?.password && (
              <label className="text-red-500 text-sm">{state.errors.password.errors[0]}</label>
            )}
          </div>
          
          
          <SignInButton
            isPending={isPending}
          />
          
        </form>

        <div className="mt-6 text-center text-sm text-slate-500">
          Dont have an account? <a href="#" className="text-blue-600 font-semibold hover:underline">Sign up</a>
        </div>

      </div>
    </main>
  );
}