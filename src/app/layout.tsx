import type { Metadata, Viewport } from "next";
import { NextIntlClientProvider } from "next-intl";
import { getLocale } from "next-intl/server";
import "@fontsource-variable/fraunces";
import "@fontsource-variable/manrope";
import "@fontsource/caveat/500.css";
import { ToastProvider } from "@/components/ui/toast";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Spice Rock Café · Ella, Sri Lanka", template: "%s · Spice Rock Café" },
  description:
    "Rooftop café in Ella with Sri Lankan rice and curry, Ella tea and sunset tables. See the menu, book a table or pre-order a hiker breakfast.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#F7F1E6",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const locale = await getLocale();
  return (
    <html lang={locale}>
      <body>
        <NextIntlClientProvider>
          <ToastProvider>{children}</ToastProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
