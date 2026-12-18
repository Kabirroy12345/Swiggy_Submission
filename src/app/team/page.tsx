import { SwiggyInfoPage } from "@/components/sites/swiggy/SwiggyInfoPage";

export default function TeamPage() {
  return (
    <SwiggyInfoPage
      badge="Company"
      title="Swiggy Leadership & Team"
      subtitle="Meet the builders, operators, and innovators driving India's convenience revolution."
      sections={[
        {
          heading: "Consumer-First Culture",
          body: "Every team at Swiggy—from engineering and data science to city operations—focuses on speed, reliability, and delight.",
        },
        {
          heading: "Cross-Functional Pods",
          body: "Food Delivery, Instamart, and Dineout collaborate on a unified membership and payments ecosystem.",
        },
      ]}
    />
  );
}
