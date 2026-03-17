"use client"

import handleRegister from "@/actions/handleRegister";
import ErrorBox from "@/components/alerts/ErrorBox";
import SignUpButton from "@/components/buttons/SignUpButton";
import FormInputField from "@/components/fields/FormInputField";
import { useActionState } from "react";

export default function SignUpPage() {
    const [state, formAction, isPending] = useActionState(handleRegister, null);


    return (
        <main className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
            <div className="max-w-5xl w-full bg-white rounded-2xl shadow-xl border border-slate-200 p-8">
                
                <div className="text-left mb-6">
                    <h1 className="text-3xl font-bold text-slate-900 tracking-tight">
                        Create an Account
                    </h1>
                    <p className="mt-2 text-xl font-bold text-slate-900">
                        Frida <span className="text-blue-600">2026</span>
                    </p>
                </div>
                
                {
                    state?.type === "fail" && state?.error && (
                        <ErrorBox
                            message={state.error}
                        />
                    )
                }

                <form
                    action={formAction}
                    noValidate
                >
                
                    <div className="flex flex-col gap-4">
                        <div className="flex gap-7">
                            <FormInputField
                                name="firstName"
                                label="First Name"
                                error={state?.type === "fail" && !!state?.details?.firstName}
                                errorDetails={
                                        state?.type === "fail" && state?.details?.firstName
                                            ? state.details.firstName.errors[0]
                                            : undefined
                                    }
                            />
                            <FormInputField
                                name="middleName"
                                label="Middle Name (Optional)"
                                error={state?.type === "fail" && !!state?.details?.middleName}
                                errorDetails={
                                        state?.type === "fail" && state?.details?.middleName
                                            ? state.details.middleName.errors[0]
                                            : undefined
                                    }
                            />
                            <FormInputField
                                name="lastName"
                                label="Last Name"
                                error={state?.type === "fail" && !!state?.details?.lastName}
                                errorDetails={
                                        state?.type === "fail" && state?.details?.lastName
                                            ? state.details.lastName.errors[0]
                                            : undefined
                                    }
                            />
                        </div>

                        <div>
                            <FormInputField 
                                name="email"
                                label="Institutional Email"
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
                                error={state?.type === "fail" && !!state?.details?.password}
                                errorDetails={
                                        state?.type === "fail" && state?.details?.password
                                            ? state.details.password.errors[0]
                                            : undefined
                                    }
                            />
                    
                            <FormInputField 
                                name="confirmPassword"
                                label="Confirm password"
                                error={state?.type === "fail" && !!state?.details?.confirmPassword}
                                errorDetails={
                                        state?.type === "fail" && state?.details?.confirmPassword
                                            ? state.details.confirmPassword.errors[0]
                                            : undefined
                                    }
                            />

                        </div>

                        <div>
                            <FormInputField 
                                name="securityQuestion"
                                label="Security question"
                                error={state?.type === "fail"  && !!state?.details?.securityQuestion}
                                errorDetails={
                                        state?.type === "fail" && state?.details?.securityQuestion
                                            ? state.details.securityQuestion.errors[0]
                                            : undefined
                                    }
                            />
                        </div>

                        <div>
                            <FormInputField 
                                name="securityAnswer"
                                label="Security Answer"
                                error={state?.type === "fail" && !!state?.details?.securityAnswer}
                                errorDetails={
                                        state?.type === "fail" && state?.details?.securityAnswer
                                            ? state.details.securityAnswer.errors[0]
                                            : undefined
                                    }
                            />
                        </div>

                        <div className="mt-4">
                            <SignUpButton
                                isPending={false}
                            />
                        </div>


                    </div>
                </form> 
            </div>
        </main>
    )
}