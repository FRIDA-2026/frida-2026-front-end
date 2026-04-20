'use client';

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";

type Status = "loading" | "success" | "error" | "missing_token";

export default function ActivationEmail() {
    const searchParams = useSearchParams();
    const token = searchParams.get('token');

    const [status, setStatus] = useState<Status>("loading");
    const [message, setMessage] = useState("");

    useEffect(() => {
        if (!token) {
            setStatus("missing_token");
            return;
        }

        fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/users/activate`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ token }),
        })
            .then((res) => res.json().then((data) => ({ ok: res.ok, data })))
            .then(({ ok, data }) => {
                if (ok) {
                    setStatus("success");
                    setMessage(data.message);
                } else {
                    setStatus("error");
                    setMessage(data.detail || "Failed to activate account.");
                }
            })
            .catch(() => {
                setStatus("error");
                setMessage("Failed to connect to server.");
            });
    }, [token]);

    return (
        <main className="min-h-screen bg-background px-4 py-10 text-foreground">
            <section className="mx-auto flex w-full max-w-3xl animate-fade-up flex-col items-center gap-10 rounded-lg border border-blue-500/10 bg-card px-6 py-10 shadow-sm sm:px-10">
                <header className="flex items-center gap-4">
                    <div className="flex h-13 w-13 items-center justify-center rounded-md bg-blue-600 text-white">
                        <span className="text-2xl font-bold">F</span>
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-slate-900">
                            Frida 2026
                        </h1>
                        <p className="text-sm font-light text-slate-700">
                            Anonymized Data Repository
                        </p>
                    </div>
                </header>

                <section className="flex w-full flex-col overflow-hidden rounded-md bg-blue-700 text-white">
                    <div className="h-2 bg-red-600" />
                    <div className="flex min-h-48 flex-col items-center justify-center gap-2 px-6 py-10 text-center">
                        <p className="text-4xl font-extrabold uppercase leading-tight">
                            FRIDA 2026
                        </p>
                        <p className="text-sm uppercase tracking-widest text-white/80">
                            Anonymized Dataset Repository Platform
                        </p>
                    </div>
                </section>

                <section className="flex w-full flex-col items-center gap-6 text-slate-700">
                    {status === "loading" && (
                        <p className="text-lg font-semibold text-slate-600">Activating your account...</p>
                    )}

                    {status === "success" && (
                        <>
                            <p className="text-3xl font-bold text-green-600">Account activated!</p>
                            <p className="text-lg text-slate-700">{message}</p>
                            <a
                                href="/login"
                                className="rounded-lg bg-slate-900 px-8 py-4 font-semibold text-white shadow-md transition hover:bg-slate-800"
                            >
                                Go to login
                            </a>
                        </>
                    )}

                    {status === "error" && (
                        <>
                            <p className="text-3xl font-bold text-red-600">Activation failed</p>
                            <p className="text-lg text-slate-700">{message}</p>
                            <a
                                href="/login"
                                className="rounded-lg bg-slate-900 px-8 py-4 font-semibold text-white shadow-md transition hover:bg-slate-800"
                            >
                                Back to login
                            </a>
                        </>
                    )}

                    {status === "missing_token" && (
                        <>
                            <p className="text-3xl font-bold text-red-600">Invalid link</p>
                            <p className="text-lg text-slate-700">Activation token was not found.</p>
                        </>
                    )}
                </section>

                <footer className="w-full border-t border-slate-200 pt-6 text-center text-sm leading-6 text-slate-500">
                    <p>Frida 2026 - Anonymized Data Repository</p>
                    <p>State University of Ceara - UECE</p>
                    <p>Av Silas Munguba 1700</p>
                    <p>CEP: 60740-000 - Fortaleza, CE</p>
                    <p className="mt-2 text-slate-400">Copyright 2026</p>
                </footer>
            </section>
        </main>
    );
}
