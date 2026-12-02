import LegalPage from "@/components/Legal/LegalPage";
import { termsOfUse } from "@/data/legal";

export const metadata = { title: "Terms — NOVA" };

export default function TermsPage() {
  return <LegalPage doc={termsOfUse} other="privacy" />;
}
