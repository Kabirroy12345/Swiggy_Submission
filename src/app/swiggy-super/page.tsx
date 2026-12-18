import { SwiggyInfoPage } from "@/components/sites/swiggy/SwiggyInfoPage";

export default function SwiggyOnePage() {
  return (
    <SwiggyInfoPage
      badge="Membership"
      title="Swiggy One"
      subtitle="One membership for unlimited free deliveries on Food & Instamart, plus extra discounts on Dineout."
      sections={[
        {
          heading: "Unlimited Free Food Delivery",
          body: "Zero delivery fees on eligible restaurant orders above ₹149 across all partner restaurants.",
        },
        {
          heading: "Free Instamart Delivery & Dineout Perks",
          body: "Enjoy free 10-minute Instamart deliveries and up to 40% extra savings on Dineout restaurant bills.",
        },
      ]}
      ctaLabel="Browse Restaurants"
      ctaHref="/restaurants"
    />
  );
}
