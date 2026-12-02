import LegalPage from "@/components/Legal/LegalPage";
import { privacyPolicy } from "@/data/legal";

export const metadata = { title: "Privacy — NOVA" };

export default function PrivacyPage() {
  return <LegalPage doc={privacyPolicy} other="terms" />;
}
