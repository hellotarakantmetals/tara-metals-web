import { site } from "./site";

/** Generic enquiry used by header / floating button / hero. */
export const DEFAULT_ENQUIRY =
  "Hello Tara Metals, I found you on your website. I'd like to know more about your wholesale range of brass, copper & kansa products. Please share your catalogue and price list.";

/** Build a wa.me link with a pre-filled message. */
export function whatsappLink(message: string = DEFAULT_ENQUIRY): string {
  return `https://wa.me/${site.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

/** Default message for a specific product's "Enquire Now" button. */
export function productEnquiry(p: { name: string; metal?: string; sizes?: string; sku?: string }): string {
  const details = [
    `• Product: ${p.name}${p.sku ? ` (${p.sku})` : ""}`,
    p.metal ? `• Metal: ${p.metal}` : null,
    p.sizes ? `• Sizes: ${p.sizes}` : null,
    `• Quantity required: ____`,
  ].filter(Boolean);
  return [
    `Hello Tara Metals, I'm interested in:`,
    ...details,
    ``,
    `Please share the wholesale price, MOQ and availability.`,
  ].join("\n");
}

export function productEnquiryLink(p: Parameters<typeof productEnquiry>[0]): string {
  return whatsappLink(productEnquiry(p));
}
