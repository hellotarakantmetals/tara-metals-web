import type { Metadata } from "next";
import LegalPage from "@/components/LegalPage";
import { site } from "@/lib/site";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Refund & Cancellation Policy",
  description: "How cancellations, transit damage, wrong items, replacements and refunds work for wholesale orders with Tara Metals, Pune.",
  path: "/refund-and-cancellation",
});

export default function RefundPage() {
  return (
    <LegalPage title="Refund & Cancellation Policy" path="/refund-and-cancellation" intro="Clear rules for wholesale orders, so both sides know where they stand.">
      <h2>1. Cancelling an order</h2>
      <ul>
        <li><strong>Before dispatch (ready stock):</strong> you may cancel by WhatsApp or email. We refund the advance after deducting any bank charges and costs already incurred for your order (for example special packing).</li>
        <li><strong>After dispatch:</strong> the order cannot be cancelled. Please see returns below.</li>
        <li><strong>Custom, engraved or specially sourced orders:</strong> cannot be cancelled once production or sourcing has started. The advance is non-refundable from that point.</li>
        <li>If we cannot supply an item (for example stock runs out), we will offer an alternative or refund the amount paid for that item in full.</li>
      </ul>

      <h2>2. Damage in transit, short supply or wrong items</h2>
      <ul>
        <li>Please record a continuous <strong>unboxing video</strong> while opening the parcel(s).</li>
        <li>Report the issue with the video and photos on WhatsApp ({site.phoneDisplay}) within <strong>48 hours</strong> of delivery.</li>
        <li>After verification, we will replace the affected items, send the missing quantity, or issue a credit note or refund for those items.</li>
        <li>Claims without an unboxing video, or reported after 48 hours, may not be accepted.</li>
      </ul>

      <h2>3. What is not covered</h2>
      <ul>
        <li>Natural variations of handmade metalware: slight differences in size, weight, colour, hammer marks or tool marks.</li>
        <li>Natural tarnishing or patina of brass and copper, and normal fading of kalai (tin lining) with use.</li>
        <li>Damage from misuse, overheating, dropping or harsh cleaning after delivery.</li>
        <li>Change of mind on wholesale orders, unless agreed by us in writing.</li>
      </ul>

      <h2>4. Returns</h2>
      <p>Returns are accepted only after we approve them in writing. Approved items must be unused, in original packing, and sent back as instructed. Return freight is paid by us only when the return is due to our error.</p>

      <h2>5. Refund method and timeline</h2>
      <p>Approved refunds are made to the original bank account or UPI ID within 7–10 working days of approval (or of receiving returned goods, where a return is required). Where a GST invoice was issued, a credit note will be raised.</p>

      <h2>6. Contact</h2>
      <p>WhatsApp {site.phoneDisplay} or email <a href={`mailto:${site.email}`}>{site.email}</a> with your invoice number.</p>
    </LegalPage>
  );
}
