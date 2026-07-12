import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { StoredCookies } from "@/models/auth/StoredCookies";

export default async function Home() {
  const store = await cookies();
  const role = store.get(StoredCookies.role)?.value;

  redirect(role ? "/datasets" : "/login");
}
