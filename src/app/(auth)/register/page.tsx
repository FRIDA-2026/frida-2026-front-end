"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { authService } from "@/services/auth";
import Link from "next/link";

export default function RegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");

    if (password !== confirmPassword) {
      setErrorMessage("As senhas não coincidem");
      return;
    }

    setLoading(true);

    try {
      await authService.register({ name, email, password });
      router.push("/login");
    } catch (error) {
      setErrorMessage("Erro ao cadastrar usuário");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl border border-slate-200 p-8">
        
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">
            Frida <span className="text-blue-600">2026</span>
          </h1>
          <h2 className="text-xl font-semibold text-slate-800 mt-4">
            Criar nova conta
          </h2>
          <p className="text-sm text-slate-500 mt-2">
            Preencha os dados para solicitar acesso ao repositório
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">

          {/* NOME COMPLETO */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">
              Nome Completo
            </label>
            <input
              type="text"
              placeholder="Seu nome aqui"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="text-slate-900 w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
            />
          </div>

          {/* EMAIL */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">
              E-mail Institucional
            </label>
            <input
              type="email"
              placeholder="pesquisador@instituicao.edu.br"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="text-slate-900 w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
            />
          </div>

          {/* SENHAS */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">
                Senha
              </label>
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="text-slate-900 w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">
                Confirmar
              </label>
              <input
                type="password"
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                className="text-slate-900 w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
              />
            </div>
          </div>

          {errorMessage && (
            <p className="text-red-600 text-sm text-center">
              {errorMessage}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-3 px-4 rounded-lg transition-colors shadow-md mt-4"
          >
            {loading ? "Cadastrando..." : "Cadastrar"}
          </button>

        </form>

        <div className="mt-6 text-center text-sm text-slate-500">
          Já possui conta?{" "}
          <Link href="/login" className="text-blue-600 font-semibold hover:underline">
            Faça login
          </Link>
        </div>

      </div>
    </main>
  );
}