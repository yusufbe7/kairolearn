import { redirect } from "next/navigation";

/** Ildiz manzil to'g'ridan-to'g'ri dashboardga olib boradi. */
export default function Home() {
  redirect("/overview");
}
