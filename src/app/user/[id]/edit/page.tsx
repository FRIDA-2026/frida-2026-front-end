"use client"

import UserCard from "@/components/misc/UserCard"

export default function EditMyselfPage() {
    return (
      <main className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
        <div className="flex animate-fade-up [animation-delay:200ms] gap-10 bg-white rounded-2xl shadow-xl border border-slate-200 p-8 px-10">
          <UserCard 
            firstName="John"
            lastName="Doe"
            email="string@example.com"
          />
        </div>
      </main>
    )
}