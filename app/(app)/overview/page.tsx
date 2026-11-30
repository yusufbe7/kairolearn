import { LiveDashboard } from "@/components/learn/live-dashboard";
import { COURSES } from "@/data/courses";

export default function OverviewPage() {
  return <LiveDashboard courses={COURSES} />;
}
