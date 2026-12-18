import { SwiggyInfoPage } from "@/components/sites/swiggy/SwiggyInfoPage";

export default function TermsPage() {
  return (
    <SwiggyInfoPage
      badge="Legal"
      title="Terms & Conditions"
      subtitle="Terms governing your use of Swiggy's food delivery, Instamart, and Dineout services."
      sections={[
        {
          heading: "Platform Usage",
          body: "By accessing or placing orders through Swiggy, you agree to provide accurate delivery location and contact information.",
        },
        {
          heading: "Orders, Pricing & Refunds",
          body: "Menu prices, taxes, and delivery fees are displayed transparently at checkout prior to payment confirmation.",
        },
      ]}
    />
  );
}
