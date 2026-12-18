import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Order Food & Groceries. Discover the best restaurants. Swiggy it!",
  description:
    "Order food online from restaurants and get it delivered. Serving in Bangalore, Hyderabad, Delhi, Gurgaon, Nagpur, Jaipur, Coimbatore, Chandigarh, Ahemedabad, Visakhapatnam, Lucknow, Noida, Mumbai, Pune, Indore, Bhopal, Kolkata and Chennai.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-white text-[#02060c]">
        {children}
      </body>
    </html>
  );
}
