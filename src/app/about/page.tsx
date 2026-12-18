import { SwiggyInfoPage } from "@/components/sites/swiggy/SwiggyInfoPage";

export default function AboutPage() {
  return (
    <SwiggyInfoPage
      badge="Company"
      title="About Swiggy"
      subtitle="Swiggy is India's pioneering on-demand convenience platform connecting millions of consumers with restaurants, grocery stores, and dining experiences."
      sections={[
        {
          heading: "Our Mission",
          body: "To elevate the quality of life for the urban consumer by offering unparalleled convenience across food delivery, quick commerce, and dining out.",
        },
        {
          heading: "Scale & Reach",
          body: "Operating across 685+ cities in India with hundreds of thousands of restaurant partners, Instamart dark stores, and Dineout partner venues.",
        },
      ]}
      ctaLabel="Order Food Now"
      ctaHref="/restaurants"
    />
  );
}
