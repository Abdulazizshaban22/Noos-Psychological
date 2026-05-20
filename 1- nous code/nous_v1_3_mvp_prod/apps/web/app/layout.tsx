import "./globals.css";
export const metadata = { title: "NOÛS", description: "Saudi Emotional Intelligence & Therapy Platform" };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <body className="bg-zinc-950 text-zinc-100 antialiased">{children}</body>
    </html>
  );
}
