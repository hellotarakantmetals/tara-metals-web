import type { Metadata, Viewport } from "next";
import { Fraunces, Inter } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import BoxBar from "@/components/BoxBar";
import Toaster from "@/components/Toaster";
import WhatsAppFloat from "@/components/WhatsAppFloat";
import JsonLd from "@/components/JsonLd";
import HideOnAdmin from "@/components/HideOnAdmin";
import { site } from "@/lib/site";
import { organizationSchema, websiteSchema } from "@/lib/seo";
import { getShopCategories } from "@/lib/catalog";

const display = Fraunces({
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz", "SOFT", "WONK"],
  variable: "--font-display",
  display: "swap",
});
const sans = Inter({ subsets: ["latin"], variable: "--font-sans", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: "TARA METAL (Tarakant) Pune | Brass, Copper & Kansa Utensils",
    template: "%s | TARA METAL",
  },
  description:
    "Wholesale brass, copper & kansa cookware, kitchenware, idols and pooja essentials from TARA METAL, Guruwar Peth, Pune. Get a quote on WhatsApp. Pan-India dispatch and GST invoices.",
  applicationName: site.name,
  authors: [{ name: site.name }],
  creator: site.name,
  publisher: site.name,
  category: "Shopping",
  formatDetection: { telephone: true, email: true, address: true },
  verification: site.googleVerification ? { google: site.googleVerification } : undefined,
  openGraph: { siteName: site.name, locale: "en_IN", type: "website" },
};

export const viewport: Viewport = {
  themeColor: "#F0E6D9",
  colorScheme: "light",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const categories = await getShopCategories();
  return (
    // data-scroll-behavior: page changes jump to the top at once; links within a page still scroll smoothly.
    <html lang="en-IN" data-scroll-behavior="smooth" className={`${display.variable} ${sans.variable}`}>
      <body>
        <HideOnAdmin>
          <Header />
        </HideOnAdmin>
        <main id="main">{children}</main>
        <HideOnAdmin>
          <Footer />
          <WhatsAppFloat />
          <BoxBar />
          {process.env.VERCEL_ENV === "production" && (
            <Script id="microsoft-clarity" strategy="afterInteractive">
              {`(function(c,l,a,r,i,t,y){
                c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
                t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
                y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
              })(window, document, "clarity", "script", "zw7nau2w9d");`}
            </Script>
          )}
        </HideOnAdmin>
        <Toaster />
        <JsonLd data={[organizationSchema(categories), websiteSchema()]} />

        {site.gaId && (
          <>
            <Script src={`https://www.googletagmanager.com/gtag/js?id=${site.gaId}`} strategy="afterInteractive" />
            <Script id="ga4" strategy="afterInteractive">
              {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${site.gaId}');`}
            </Script>
          </>
        )}
      </body>
    </html>
  );
}
