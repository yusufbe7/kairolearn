import { MentorChat } from "@/components/learn/mentor-chat";

export const metadata = { title: "Kairo AI" };

export default function AssistantPage() {
  return (
    <div className="animate-fade-up">
      <MentorChat />
    </div>
  );
}
