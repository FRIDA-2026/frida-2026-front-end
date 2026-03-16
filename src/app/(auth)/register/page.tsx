import SignUpButton from "@/components/buttons/SignUpButton";
import FormInputField from "@/components/fields/FormInputField";

export default function SignUpPage() {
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
                
                <div className="flex flex-col gap-4">
                    <div className="flex gap-7">
                        <FormInputField
                            name="firstName"
                            label="First Name"
                            error={false}
                        />
                        <FormInputField
                            name="middleName"
                            label="Middle Name (Optional)"
                            error={false}
                        />
                        <FormInputField
                            name="firstName"
                            label="Last Name"
                            error={false}
                        />
                    </div>

                    <div>
                        <FormInputField 
                            name="email"
                            label="Institutional Email"
                            error={false}
                        />
                    </div>

                    <div className="flex gap-7">

                        <FormInputField 
                            name="password"
                            label="Password"
                            error={false}
                        />
                
                        <FormInputField 
                            name="passwordConfirmation"
                            label="Confirm password"
                            error={false}
                        />

                    </div>

                    <div>
                        <FormInputField 
                            name="securityQuestion"
                            label="Security question"
                            error={false}
                        />
                    </div>

                    <div>
                        <FormInputField 
                            name="securityAnswer"
                            label="Security Answer"
                            error={false}
                        />
                    </div>

                    <div className="mt-4">
                        <SignUpButton
                            isPending={false}
                        />
                    </div>


                </div>
            </div>
        </main>
    )
}