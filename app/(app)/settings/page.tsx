import { PageHeader } from "@/components/layout/page-header";
import { ProfileSettings } from "@/components/learn/profile-settings";
export const metadata = { title: "Sozlamalar" };
export default function SettingsPage() {
  return (
    <div className="animate-fade-up">
      <PageHeader
        eyebrow="Sozlamalar"
        title="Profil va o‘quv yo‘li"
        description="Darajangiz yoki dasturlash tilini istalgan payt o‘zgartiring."
      />
      <ProfileSettings />
    </div>
  );
}
