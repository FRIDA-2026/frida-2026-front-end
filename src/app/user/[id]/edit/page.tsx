"use client"

import SaveChangesButton from "@/components/buttons/SaveChangesButton"
import FormInputField from "@/components/inputFields/FormInputField"
import UserCard from "@/components/misc/UserCard"
import { ChangeEvent, useState } from "react";

export default function EditMyselfPage() {
  const currentFirstName = "John";
  
  const response = undefined;
  let currentMiddleName: string; 
  if (response === undefined) {
    currentMiddleName = "";
  } else {
    currentMiddleName = response;
  }
  
  const currentLastName = "Doe";
  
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
    return !((currentFirstName !== newFirstName) || (currentMiddleName !== newMiddleName) || (currentLastName !== newLastName));
  }
  
  
  return (
    <main className="flex flex-col items-center min-h-screen bg-slate-50">
      <div className="flex flex-col max-w-4xl gap-11 items-center justify-center p-14">
        
        <div className="animate-fade-up [animation-delay:150ms] text-left mr-auto flex flex-col gap-3">
          <p className="text-slate-900 font-bold text-3xl">Profile</p>
          <p className="text-slate-600 text-lg">Manage how your name appears to others on the platform.</p>
        </div>
        
        <UserCard 
          firstName={newFirstName}
          middleName={newMiddleName}
          lastName={newLastName}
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
                value={newFirstName}
                onChange={handleFirstNameChange}
              ></FormInputField>
            
              <FormInputField
                label="Middle Name"
                value={newMiddleName}
                onChange={handleMiddleNameChange}
              ></FormInputField>
            
              <FormInputField
                label="Last Name"
                value={newLastName}
                onChange={handleLastNameChange}
              ></FormInputField>
            </div>
          </form>
          <SaveChangesButton
          disabled={isNotModified()}
        />
        </div>
      </div>
    </main>
  )
}