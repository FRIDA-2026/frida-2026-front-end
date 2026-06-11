"use client"

import handleUpdate from "@/actions/auth/handleUpdate";
import SaveChangesButton from "@/components/pages/editUser/SaveChangesButton"
import UserCard from "@/components/pages/editUser/UserCard";
import Button from "@/components/ui/buttons/button";
import FormBox from "@/components/ui/form/FormBox";
import FormInputField from "@/components/ui/inputFields/FormInputField"
import { useToast } from "@/components/ui/toastNotification/Toast";
import { GetUserResponse } from "@/models/GetUserResponse";
import { useRouter } from "next/navigation";
import { ChangeEvent, useActionState, useEffect, useState } from "react";


interface EditUserFormProps {
  user: GetUserResponse,
  isSelf: boolean
}

export default function EditUserForm({ user, isSelf }: EditUserFormProps) {
  const handleUpdateWithId = handleUpdate.bind(null, user.id);
  const [state, formAction, isPending] = useActionState(handleUpdateWithId, null);
  const router = useRouter();
  const toast = useToast();
  
  const currentFirstName = user.first_name;
  
  const response = user.middle_name;
  let currentMiddleName: string; 
  if (response === null || response === undefined) {
    currentMiddleName = "";
  } else {
    currentMiddleName = response;
  }
  
  const currentLastName = user.last_name;
  
  const [newFirstName, setNewFirstName] = useState<string>(currentFirstName);
  const [newMiddleName, setNewMiddleName] = useState<string>(currentMiddleName);
  const [newLastName, setNewLastName] = useState<string>(currentLastName);
  
  function handleFirstNameChange(event: ChangeEvent<HTMLInputElement>){
    setNewFirstName(event.target.value)
  }

  function handleMiddleNameChange(event: ChangeEvent<HTMLInputElement>){
    setNewMiddleName(event.target.value)
  }
  
  function handleLastNameChange(event: ChangeEvent<HTMLInputElement>){
    setNewLastName(event.target.value)
  }
  
  function isNotModified() {
    return !(
      (currentFirstName.trim() !== newFirstName.trim()) ||
      (currentMiddleName.trim() !== newMiddleName.trim()) || 
      (currentLastName.trim() !== newLastName.trim()));
  }
  
  useEffect(() => {
    if (state?.type === "fail" && state?.error) {
      toast.error(state.error);
    }
    if (state?.type === "success") {
      toast.success("Updated user information.");
      router.refresh()
    }
  }, [state, toast, router])
  
  return (
    <main className="flex flex-col items-center min-h-screen bg-slate-50">
      <div className="container flex flex-col w-full gap-8 items-center justify-center">
        
        <div className="text-left mr-auto flex flex-col gap-3">
          <p className="text-slate-900 font-bold text-2xl sm:text-3xl">Edit Profile</p>
        </div>
        
        <UserCard
          firstName={newFirstName}
          middleName={newMiddleName}
          lastName={newLastName}
          email={user.email}
        />

        <FormBox label="Personal Information">
          <form action={formAction} noValidate>
            <div className="flex flex-col gap-6 sm:gap-8">
              <FormInputField
                name="first_name"
                label="First Name"
                value={newFirstName}
                onChange={handleFirstNameChange}
                error={state?.type === "fail" && !!state?.details?.first_name}
                errorDetails={
                  state?.type === "fail" && state?.details?.first_name
                  ? state.details.first_name.errors[0]
                  : undefined
                }
              />
              
              <FormInputField
                name="middle_name"
                label="Middle Name (optional)"
                value={newMiddleName}
                onChange={handleMiddleNameChange}
                error={state?.type === "fail" && !!state?.details?.middle_name}
                errorDetails={
                  state?.type === "fail" && state?.details?.middle_name
                  ? state.details.middle_name.errors[0]
                  : undefined
                }
              />
              
              <FormInputField
                name="last_name"
                label="Last Name"
                value={newLastName}
                onChange={handleLastNameChange}
                error={state?.type === "fail" && !!state?.details?.last_name}
                errorDetails={
                  state?.type === "fail" && state?.details?.last_name
                  ? state.details.last_name.errors[0]
                  : undefined
                }
              />
              
              <SaveChangesButton
                isPending={isPending}
                disabled={isNotModified()}
              />
            </div>
          </form>
        </FormBox>

        {isSelf &&
          <FormBox
            label="Credentials"
          >
            <p className="text-slate-900 font-semibold">Password</p>
            <Button
              label="Change Password"
              type="secondary"
              onClick={() => router.push("/account/edit/change-password")}
            />
          </FormBox>
        }
      </div>
    </main>
  )
}