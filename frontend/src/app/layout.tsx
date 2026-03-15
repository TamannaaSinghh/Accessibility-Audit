import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Accessibility Testing Platform — Automated WCAG Compliance Auditor",
  description:
    "Scan any website for accessibility issues. Automated WCAG testing with visual dashboards, developer insights, and exportable reports.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <div className="animated-bg" />
        {children}
      </body>
    </html>
  );
}
