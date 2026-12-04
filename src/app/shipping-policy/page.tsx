import type { Metadata } from "next";
import LegalPage from "@/components/LegalPage";
import { site } from "@/lib/site";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Shipping & Delivery Policy",
  description: "Dispatch times, freight, packing, local Pune delivery and pan-India transport for Tara Metals wholesale orders.",
  path: "/shipping-policy",
});

export default function ShippingPage() {
  return (
    <LegalPage title="Shipping & Delivery Policy" path="/shipping-policy" intro="How and when your order leaves our shop in Pune.">
      <h2>1. Dispatch time</h2>
      <ul>
        <li><strong>Ready stock:</strong> usually dispatched within 2–5 working days after payment is received.</li>
        <li><strong>Custom, engraved or large orders:</strong> the timeline is confirmed with your quotation.</li>
        <li>During peak festival seasons (Ganesh Chaturthi, Navratri, Diwali, wedding season), please order early — dispatch may take longer.</li>
      </ul>

      <h2>2. Delivery options</h2>
      <ul>
        <li><strong>Pickup:</strong> collect from our shop in Guruwar Peth, Pune by appointment.</li>
        <li><strong>Local Pune delivery:</strong> can be arranged at actual cost.</li>
        <li><strong>Outside Pune:</strong> through your nominated transporter, or a transport / courier partner arranged by us.</li>
      </ul>

      <h2>3. Freight and packing</h2>
      <p>Freight depends on weight, volume and destination, and is quoted with your order or paid to the transporter on delivery (&quot;to pay&quot;), as agreed. Goods are packed in cartons with protective wrapping suitable for metalware.</p>

      <h2>4. Tracking</h2>
      <p>We share the transporter name, LR / docket number and invoice on WhatsApp once goods are dispatched.</p>

      <h2>5. Receiving your goods</h2>
      <p>Check the number of cartons against the LR, note any visible damage on the delivery receipt, and record an unboxing video. Report problems within 48 hours as described in our Refund &amp; Cancellation Policy.</p>

      <h2>6. Exports</h2>
      <p>For orders outside India, contact us on WhatsApp ({site.phoneDisplay}) to discuss feasibility, documentation and shipping.</p>
    </LegalPage>
  );
}
