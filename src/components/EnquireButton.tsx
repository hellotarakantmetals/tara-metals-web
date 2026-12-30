import { whatsappLink } from "@/lib/whatsapp";
import { WhatsAppIcon } from "./Icons";

type Props = {
  message?: string;
  label?: string;
  variant?: "primary" | "marigold" | "outline";
  className?: string;
  /** Short label for analytics / accessibility, e.g. product name */
  context?: string;
};

/** Every "Get a Quote" on the site goes through this — opens WhatsApp with a pre-filled message. */
export default function EnquireButton({ message, label = "Get a Quote", variant = "primary", className = "", context }: Props) {
  const cls = variant === "marigold" ? "btn-marigold" : variant === "outline" ? "btn-outline" : "btn-primary";
  return (
    <a
      href={whatsappLink(message)}
      target="_blank"
      rel="noopener noreferrer"
      className={`${cls} ${className}`}
      aria-label={context ? `${label} on WhatsApp about ${context}` : `${label} on WhatsApp`}
      data-enquiry={context ?? "general"}
    >
      <WhatsAppIcon className="h-4 w-4" />
      {label}
    </a>
  );
}
