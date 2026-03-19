"use client"

import SaveChangesButton from "@/components/buttons/SaveChangesButton"
import FormInputField from "@/components/inputFields/FormInputField"
import UserCard from "@/components/misc/UserCard"

export default function EditMyselfPage() {
    return (
      <main className="flex flex-col items-center min-h-screen bg-slate-50">
        <div className="flex flex-col max-w-4xl gap-11 items-center justify-center p-14">
          
          <div className="animate-fade-up [animation-delay:150ms] text-left mr-auto flex flex-col gap-3">
            <p className="text-slate-900 font-bold text-3xl">Profile</p>
            <p className="text-slate-600 text-lg">Manage how your name appears to others on the platform.</p>
          </div>
          
          <UserCard 
            firstName="John"
            middleName="String"
            lastName="Doe"
            email="string@example.com"
          />
          
          
          
            <div
              className="flex flex-col animate-fade-up [animation-delay:250ms] gap-10 bg-white rounded-2xl shadow-xl border border-slate-200 p-8 px-10 text-left w-full pb-15"
            >
              <p className="text-slate-900 font-bold text-2xl">Personal Information</p>
              
              <form>
                <div className="flex flex-col gap-8">
                  <FormInputField
                    label="First Name"
                  ></FormInputField>
                  <FormInputField
                    label="Middle Name"
                  ></FormInputField>
                  <FormInputField
                    label="Last Name"
                  ></FormInputField>
                </div>
              </form>
            <SaveChangesButton />
            </div>
        </div>
      </main>
    )
}