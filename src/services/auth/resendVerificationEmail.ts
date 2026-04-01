"use server"

export async function resendVerificationEmail(email: string){
  const BACKEND_URL = process.env.BACKEND_URL;
    if (!BACKEND_URL) {
        throw new Error("BACKEND_URL environment variable was not set.")
    }
    
    try {
      const res = await fetch(`${BACKEND_URL}/api/v1/users/resend-activation`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({email: email}),
      })
      
      if (!res.ok) {
        throw new Error("Failed to resend email. Try again later.")
      }
    } catch {
      throw new Error("Failed to connect to server. Try again later.")
    }
    
}