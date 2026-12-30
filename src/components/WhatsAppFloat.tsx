import { whatsappLink } from "@/lib/whatsapp";
import { WhatsAppIcon } from "./Icons";

export default function WhatsAppFloat() {
  return (
    <a
      href={whatsappLink()}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Get a quote from TARA METAL on WhatsApp"
      className="group fixed bottom-5 right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-green-600 text-bone shadow-lg shadow-green-600/40 transition-all hover:scale-105 max-md:[html[data-box-bar]_&]:bottom-24 md:bottom-8 md:right-8"
    >
      <span className="absolute inset-0 animate-ping rounded-full bg-green-600 opacity-30 motion-reduce:hidden" />
      <WhatsAppIcon className="relative h-7 w-7" />
      <span className="pointer-events-none absolute right-16 hidden whitespace-nowrap rounded-full bg-bone px-3 py-1.5 text-xs text-burgundy shadow-lift group-hover:block">
        Get a quote
      </span>
    </a>
  );
}
