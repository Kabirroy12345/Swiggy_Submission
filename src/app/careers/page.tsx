import { SwiggyInfoPage } from "@/components/sites/swiggy/SwiggyInfoPage";

export default function CareersPage() {
  return (
    <SwiggyInfoPage
      badge="Life at Swiggy"
      title="Careers at Swiggy"
      subtitle="Build technology, logistics, and consumer experiences that serve millions of orders every day."
      sections={[
        {
          heading: "Engineering & Product",
          body: "Work on real-time dispatch algorithms, hyperlocal search, and low-latency mobile & web storefronts.",
        },
        {
          heading: "Operations & Growth",
          body: "Scale Instamart supply chains, restaurant partnerships, and city launches across 685+ Indian cities.",
        },
      ]}
      ctaLabel="Explore Swiggy Corporate"
      ctaHref="/corporate"
    />
  );
}
