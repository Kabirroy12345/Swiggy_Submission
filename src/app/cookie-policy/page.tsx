import { SwiggyInfoPage } from "@/components/sites/swiggy/SwiggyInfoPage";

export default function CookiePolicyPage() {
  return (
    <SwiggyInfoPage
      badge="Legal"
      title="Cookie Policy"
      subtitle="How Swiggy uses cookies and similar technologies to remember your location, cart, and preferences."
      sections={[
        {
          heading: "Essential Cookies",
          body: "Required for core functionality including delivery location selection, login session state, and cart persistence.",
        },
        {
          heading: "Analytics & Personalization",
          body: "Used to improve restaurant discovery, search relevance, and offer recommendations.",
        },
      ]}
    />
  );
}
