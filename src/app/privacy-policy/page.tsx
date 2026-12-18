import { SwiggyInfoPage } from "@/components/sites/swiggy/SwiggyInfoPage";

export default function PrivacyPolicyPage() {
  return (
    <SwiggyInfoPage
      badge="Legal"
      title="Privacy Policy"
      subtitle="How Swiggy collects, uses, and protects your personal information."
      sections={[
        {
          heading: "Information We Collect",
          body: "We collect contact details, delivery addresses, and order preferences strictly to fulfill your orders and improve service reliability.",
        },
        {
          heading: "Data Security",
          body: "All sensitive payment and personal data is encrypted in transit and handled in accordance with applicable data protection standards.",
        },
      ]}
    />
  );
}
