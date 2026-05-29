import { redirect } from "next/navigation";

export default function DashboardDealsRedirect() {
  redirect("/app/deals");
}
