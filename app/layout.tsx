import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "بوابة نتائج الطلبة | كلية الهندسة وتكنولوجيا المعلومات",
  description: "بوابة إلكترونية سريعة للاستعلام عن نتائج الطلبة باستخدام الرقم الجامعي.",
  openGraph: {
    title: "بوابة نتائج الطلبة | كلية الهندسة وتكنولوجيا المعلومات",
    description: "استعلم عن نتيجتك بالرقم الجامعي.",
    type: "website",
    images: ["/og.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: "بوابة نتائج الطلبة | كلية الهندسة وتكنولوجيا المعلومات",
    description: "استعلم عن نتيجتك بالرقم الجامعي.",
    images: ["/og.png"],
  },
  icons: {
    icon: "/engineering-faculty-logo.png",
    shortcut: "/engineering-faculty-logo.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl">
      <body>{children}</body>
    </html>
  );
}
