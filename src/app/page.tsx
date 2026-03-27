import { redirect } from "next/navigation";

import { getAuthContext, getAuthorizedHomePath } from "@/lib/auth";

export default async function HomePage() {
  const context = await getAuthContext();

  if (context) {
    redirect(getAuthorizedHomePath(context));
  }

  redirect("/login");
}
