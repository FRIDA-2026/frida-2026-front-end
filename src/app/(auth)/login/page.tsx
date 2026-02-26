'use client'

import handleLogin from "@/actions/auth";
import { useActionState } from 'react'
import SignInButton from "../../../components/buttons/SignInButton";

export default function LoginPage() {
  const [state, formAction, isPending] = useActionState(handleLogin, null);
  
  return (
    <main className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl border border-slate-200 p-8">
        
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">
            Frida <span className="text-blue-600">2026</span>
          </h1>
          <p className="text-sm text-slate-500 mt-2">
            Acesso ao repositório de dados anonimizados
          </p>
        </div>

        <form
          action={formAction}
          className="space-y-6"
          noValidate
        >
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              E-mail Institucional
            </label>
            <input 
              name="email"
              type="email" 
              placeholder="pesquisador@instituicao.edu.br"
              className="w-full px-4 py-3 rounded-lg border border-slate-300 text-slate-700 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
            />
            {state?.errors?.email && (
              <label className="text-red-500 text-sm">{state.errors.email.errors[0]}</label>
            )}
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Senha de Acesso
            </label>
            <input
              name="password"
              type="password" 
              placeholder="••••••••"
              className="w-full px-4 py-3 rounded-lg border border-slate-300 text-slate-700 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
            />
            {state?.errors?.password&& (
              <label className="text-red-500 text-sm">{state.errors.password.errors[0]}</label>
            )}
          </div>
          
          <SignInButton
            isPending={isPending}
          />
          
        </form>

        <div className="mt-6 text-center text-sm text-slate-500">
          Não possui credenciais? <a href="#" className="text-blue-600 font-semibold hover:underline">Solicite acesso</a>
        </div>

      </div>
    </main>
  );
}