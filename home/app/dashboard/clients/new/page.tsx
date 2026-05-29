import { redirect } from "next/navigation";

export default function DashboardNewClientRedirect() {
  redirect("/app/clients/new");
}
