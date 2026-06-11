"use client"

import RequirementCircle from "@/components/pages/register/RequirementCircle";
import FormBox from "@/components/ui/form/FormBox";
import FormInputField from "@/components/ui/inputFields/FormInputField";
import { ChangeEvent, useState } from "react";

export default function ChangePasswordPage() {
  const [passwordField, setPasswordField] = useState<string>("");

  const [characterReq, setCharacterReq] = useState<boolean>(false);
  const [upperCaseReq, setUpperCaseReq] = useState<boolean>(false);
  const [lowerCaseReq, setLowerCaseReq] = useState<boolean>(false);
  const [specialCharReq, setSpecialCharReq] = useState<boolean>(false);
  const [numberReq, setNumberReq] = useState<boolean>(false);

  function handlePasswordChange(event: ChangeEvent<HTMLInputElement>) {
    const value = event.target.value;

    setCharacterReq(value.length >= 8);
    setUpperCaseReq(/[A-Z]/.test(value));
    setLowerCaseReq(/[a-z]/.test(value));
    setSpecialCharReq(/[!@#$%^&*]/.test(value));
    setNumberReq(/[0-9]/.test(value));

    setPasswordField(value);
  }
  
  return (
    <main className="container mx-auto">
      <div className="flex flex-col gap-8">
        <div className="text-left mr-auto flex flex-col gap-3">
          <p className="text-slate-900 font-bold text-2xl sm:text-3xl">Change Password</p>
        </div>
  
        <FormBox>
          <div className="flex flex-col gap-7">
            <FormInputField
              name="old_password"
              label="Old Password"
              isSecret
              required
            />
            
            <div className="flex gap-7">
              <FormInputField
                name="password"
                label="New Password"
                isSecret
                required
                onChange={handlePasswordChange}
                value={passwordField}
              />
  
              <FormInputField
                name="password_confirmation"
                label="Confirm New Password"
                isSecret
                autoComplete="new-password"
              />
            </div>
  
            <div className="flex flex-col gap-3">
              <p className="text-slate-600">Password must contain at least:</p>
  
              <div className="grid grid-cols-2 grid-rows-3 gap-1 [&>*:nth-child(even)]:ml-3">
                <RequirementCircle label="8 characters" check={characterReq} />
                <RequirementCircle label="One number" check={numberReq} />
                <RequirementCircle
                  label="One upper case letter"
                  check={upperCaseReq}
                />
                <RequirementCircle
                  label="One lower case letter"
                  check={lowerCaseReq}
                />
                <RequirementCircle
                  label="One special character (@, !, #, $, %, ^, &, *)"
                  check={specialCharReq}
                />
              </div>
          </div>
          
          </div>
        </FormBox>
      </div>
    </main>
  )
} 