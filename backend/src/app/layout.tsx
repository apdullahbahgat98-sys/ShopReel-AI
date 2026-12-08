import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ShopReel AI — ريلز المحلات",
  description:
    "فويس 15 ثانية بالعامية يتحول لـ 5 ريلز فيرال 9:16 مع سكريبت وكابشن وحساب الخصم.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <body>{children}</body>
    </html>
  );
}
