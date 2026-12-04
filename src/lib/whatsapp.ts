import { site } from "./site";

/** Generic enquiry used by header / floating button / hero. */
export const DEFAULT_ENQUIRY =
  "Hello Tara Metals, I found you on your website. I'd like a quote for your wholesale range of brass, copper & kansa products. Please share your catalogue and price list.";

/** Build a wa.me link with a pre-filled message. */
export function whatsappLink(message: string = DEFAULT_ENQUIRY): string {
  return `https://wa.me/${site.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

type EnquiryProduct = {
  name: string;
  metal?: string;
  sizes?: string;
  sku?: string;
  /** The size the buyer picked, if any. */
  size?: string;
  quantity?: number;
};

/** Default message for a product's "Get a Quote" button. */
export function productEnquiry(p: EnquiryProduct): string {
  const details = [
    `• Product: ${p.name}${p.sku ? ` (${p.sku})` : ""}`,
    p.metal ? `• Metal: ${p.metal}` : null,
    p.size ? `• Size: ${p.size}` : p.sizes ? `• Sizes: ${p.sizes}` : null,
    `• Quantity required: ${p.quantity ?? "____"}`,
  ].filter(Boolean);
  return [
    `Hello Tara Metals, I'd like a quote for:`,
    ...details,
    ``,
    `Please share the wholesale price, MOQ and availability.`,
  ].join("\n");
}
