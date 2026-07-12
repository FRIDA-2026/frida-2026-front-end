import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { StoredCookies } from "@/models/auth/StoredCookies";

export default async function Home() {
  const store = await cookies();
  const token = store.get(StoredCookies.access_token)?.value;

  redirect(token ? "/datasets" : "/login");
}
