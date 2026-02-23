import { api } from "@/lib/api";

//Login request payload
interface LoginPayload {
  email: string;
  password: string;
}
//Login request payload
interface RegisterPayload {
  name: string;
  email: string;
  password: string;
}
/** Token storage is handled via httpOnly cookies,
 not via localStorage, due to proxy-based route protection.
 */
export const authService = {

  //Sends credentials to the backend.
   // The backend must return a Set-Cookie (httpOnly) token.
  async login(data: LoginPayload) {
    const response = await api.post("/auth/login", data);
    return response.data;
  },

  //Creates a new user account.
  async register(data: RegisterPayload) {
    const response = await api.post("/auth/register", data);
    return response.data;
  },
  //Calls backend to clear authentication cookie and redirects to login page.
  async logout() {
    await api.post("/auth/logout");

    if (typeof window !== "undefined") {
      window.location.href = "/login";
    }
  },
};