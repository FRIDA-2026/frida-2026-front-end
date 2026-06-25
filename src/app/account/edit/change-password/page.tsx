"use client"

import ChangePasswordForm from "@/components/pages/edit/change-password/ChangePasswordForm";
import FormBox from "@/components/ui/form/FormBox";

export default function ChangePasswordPage() {
  return (
    <main className="w-full h-full max-w-7xl">
      <div className="flex flex-col gap-8">
        <div className="text-left mr-auto flex flex-col gap-3">
          <p className="text-slate-900 font-bold text-2xl sm:text-3xl">Change Password</p>
        </div>
  
        <FormBox>
          <ChangePasswordForm />
        </FormBox>
      </div>
    </main>
  )
} 