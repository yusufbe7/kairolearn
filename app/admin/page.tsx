import { AdminPanel } from "@/components/learn/admin-panel";
import { COURSES } from "@/data/courses";

export const metadata = { title: "Admin panel" };

export default function AdminPage() {
  return <AdminPanel courses={COURSES} />;
}
