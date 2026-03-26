"use client"

import handleRegister from "@/actions/handleRegister";
import SignUpButton from "@/components/buttons/SignUpButton";
import FormInputField from "@/components/inputFields/FormInputField";
import { ChangeEvent, useActionState, useEffect, useState } from "react";
import RequirementCircle from "@/components/misc/RequirementCircle";
import RegisterPageBanner from "@/components/misc/RegisterPageBanner";
import Image from "next/image";
import { useToast } from "@/components/toastNotification/Toast";
import { resendVerificationEmail } from "@/services/auth/resendVerificationEmail";

export default function SignUpPage() {
  const [state, formAction, isPending] = useActionState(handleRegister, null);
  const [email, setEmail] = useState<string>("");
  
  function handleEmailChange(event: ChangeEvent<HTMLInputElement>){
    setEmail(event.target.value);
  }
  
  const toast = useToast();
  useEffect(() => {
    if (state?.type === "fail" && state?.error) {
      toast.error(state.error);
    }
  }, [state, toast])

  const [ passwordField, setPasswordField ] = useState<string>("");

  const [ characterReq, setCharacterReq ] = useState<boolean>(false);
  const [ upperCaseReq, setUpperCaseReq ] = useState<boolean>(false);
  const [ lowerCaseReq, setLowerCaseReq ] = useState<boolean>(false);
  const [ specialCharReq, setSpecialCharReq ] = useState<boolean>(false);
  const [ numberReq, setNumberReq] = useState<boolean>(false);

  
  function handlePasswordChange(event: ChangeEvent<HTMLInputElement>){
    const value = event.target.value;
    
    setCharacterReq(value.length >= 8);
    setUpperCaseReq(/[A-Z]/.test(value));
    setLowerCaseReq(/[a-z]/.test(value));
    setSpecialCharReq(/[!@#$%^&*]/.test(value));
    setNumberReq(/[0-9]/.test(value))

    setPasswordField(value);
  }
  
  if (state?.type === "success") {
    return (
      <main className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
        <div className="animate-fade-up flex flex-col max-w-3xl items-center [animation-delay:200ms] bg-white rounded-2xl shadow-xl border border-slate-200 p-20 gap-5">
          <Image className="animate-fade-up [animation-delay:250ms]"
            src={"/pages/checkEmail/email-svgrepo-com.svg"} alt="Email Icon" width={172} height={172}
          />
          <p className="text-slate-900 font-bold text-4xl animate-fade-up [animation-delay:300ms]">Check your Inbox</p>
            
          <div className="flex flex-col items-center text-center gap-4 mt-5 animate-fade-up [animation-delay:350ms]">
            <p className="text-slate-900 text-2xl">We’ve sent you an email containing further instructions on how to activate your account.</p>
            <p className="text-slate-900 text-2xl">If you do not see it, check your spam folder or <a className="cursor-pointer text-blue-600" onClick={() => resendVerificationEmail(email)}>click here</a> to resend the email.</p>
          </div>
        </div>
      </main>
    )
  }
  
  return (
    <main className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
      <div className="flex animate-fade-up [animation-delay:200ms] gap-10 bg-white rounded-2xl shadow-xl border border-slate-200 p-8 px-10">
        
        <div className="hidden lg:flex">
          <RegisterPageBanner />
        </div>
        
            <div>
              <div className="text-left mt-6 mb-6">
                  <h1 className="text-3xl font-bold text-slate-900 tracking-tight">
                      Create an Account
                  </h1>
              </div>
              
              <form
                  action={formAction}
                  noValidate
              >
              
                  <div className="flex flex-col gap-4">
                      <div className="flex gap-7">
                          <FormInputField
                              name="first_name"
                              label="First Name"
                              error={state?.type === "fail" && !!state?.details?.first_name}
                              errorDetails={
                                      state?.type === "fail" && state?.details?.first_name
                                          ? state.details.first_name.errors[0]
                                          : undefined
                                  }
                          />
                          <FormInputField
                              name="middle_name"
                              label="Middle Name (Optional)"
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
                              error={state?.type === "fail" && !!state?.details?.last_name}
                              errorDetails={
                                      state?.type === "fail" && state?.details?.last_name
                                          ? state.details.last_name.errors[0]
                                          : undefined
                                  }
                          />
                      </div>

                      <div>
                          <FormInputField 
                              name="email"
                              label="Institutional Email"
                              onChange={handleEmailChange}
                              value={email}
                              error={state?.type === "fail" && !!state?.details?.email}
                              errorDetails={
                                      state?.type === "fail" && state?.details?.email
                                          ? state.details.email.errors[0]
                                          : undefined
                                  }
                          />
                      </div>

                      <div className="flex gap-7">

                          <FormInputField 
                              name="password"
                              label="Password"
                              isSecret={true}
                              onChange={handlePasswordChange}
                              value={passwordField}
                              error={state?.type === "fail" && !!state?.details?.password}
                              errorDetails={
                                      state?.type === "fail" && state?.details?.password
                                          ? state.details.password.errors[0]
                                          : undefined
                                  }
                          />
                  
                          <FormInputField 
                              name="password_confirmation"
                              label="Confirm password"
                              isSecret={true}
                              error={state?.type === "fail" && !!state?.details?.password_confirmation}
                              errorDetails={
                                      state?.type === "fail" && state?.details?.password_confirmation
                                          ? state.details.password_confirmation.errors[0]
                                          : undefined
                                  }
                          />
                      </div>

                      <div className="flex flex-col gap-3">
                        <p className="text-slate-600">Password must contain at least:</p>
                
                        <div className="grid grid-cols-2 grid-rows-3 gap-1 [&>*:nth-child(even)]:ml-3">
                            <RequirementCircle
                                label="8 characters"
                                check={characterReq}
                            />
                            <RequirementCircle
                                label="One number"
                                check={numberReq}
                            />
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

                      <div>
                          <FormInputField 
                              name="security_question"
                              label="Security question"
                              error={state?.type === "fail"  && !!state?.details?.security_question}
                              errorDetails={
                                      state?.type === "fail" && state?.details?.security_question
                                          ? state.details.security_question.errors[0]
                                          : undefined
                                  }
                          />
                      </div>

                      <div>
                          <FormInputField 
                              name="security_answer"
                              label="Security Answer"
                              error={state?.type === "fail" && !!state?.details?.security_answer}
                              errorDetails={
                                      state?.type === "fail" && state?.details?.security_answer
                                          ? state.details.security_answer.errors[0]
                                          : undefined
                                  }
                          />
                      </div>

                      <div className="mt-4">
                          <SignUpButton
                              isPending={isPending}
                          />
                      </div>
                  </div>
              </form>
          </div>
        </div>
    </main>
  )
}