import type { Metadata } from "next";
import Link from "next/link";
import LegalPage from "@/components/LegalPage";
import { site } from "@/lib/site";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Terms & Conditions",
  description: "Terms for wholesale enquiries, quotations, orders, payment, delivery and use of the Tara Metals website.",
  path: "/terms-and-conditions",
});

export default function TermsPage() {
  return (
    <LegalPage title="Terms & Conditions" path="/terms-and-conditions" intro="These terms apply to the use of this website and to orders placed with Tara Metals.">
      <h2>1. About these terms</h2>
      <p>
        By using this website or placing an order with {site.legalName} (&quot;Tara Metals&quot;), you agree to these terms. Orders are
        primarily business-to-business (B2B). Any specific terms agreed in writing (WhatsApp, email or on our invoice) for a particular order will prevail over these general terms.
      </p>

      <h2>2. Website content</h2>
      <ul>
        <li>The website is a catalogue for information and enquiry. It is not an online shop, and nothing on it is an offer to sell at a fixed price.</li>
        <li>Photos are representative. Many images are illustrations or stock photography. Handmade metalware varies in size, weight, colour and finish; small tool marks are normal.</li>
        <li>Sizes, capacities and weights are approximate. Ask us to confirm exact specifications before you order.</li>
      </ul>

      <h2>3. Quotations and prices</h2>
      <ul>
        <li>Prices depend on current metal rates, weight, finish and quantity. Quotations are valid for the period stated in the quote, or 3 days if no period is stated.</li>
        <li>Prices are in Indian Rupees and exclude GST, packing and freight unless the quote says otherwise.</li>
        <li>Minimum order quantities (MOQ) vary by product and are confirmed in the quotation.</li>
      </ul>

      <h2>4. Orders and payment</h2>
      <ul>
        <li>An order is confirmed only when we acknowledge it and receive the agreed advance.</li>
        <li>The balance is payable before dispatch unless credit terms are agreed in writing.</li>
        <li>We accept bank transfer (NEFT/RTGS/IMPS) and UPI to accounts in the name of our business only. Please verify bank details with us by phone before paying.</li>
        <li>A GST invoice is issued for every order. Please share your GSTIN before the invoice is raised.</li>
      </ul>

      <h2>5. Custom and engraved orders</h2>
      <p>For engraving, logo printing, custom sets or special sizes, you are responsible for the accuracy of the approved text, artwork and specifications. Custom orders cannot be cancelled once production has started and are not returnable except for manufacturing defects.</p>

      <h2>6. Delivery</h2>
      <p>Dispatch times and freight are explained in our <Link href="/shipping-policy">Shipping &amp; Delivery Policy</Link>. Risk passes to you when goods are handed to the transporter, unless delivery by us is agreed.</p>

      <h2>7. Returns, cancellations and refunds</h2>
      <p>These are covered by our <Link href="/refund-and-cancellation">Refund &amp; Cancellation Policy</Link>.</p>

      <h2>8. Product use and care</h2>
      <p>Brass and copper cookware should be used with an intact kalai (tin lining) for cooking, and cared for as described in our <Link href="/faqs">FAQs</Link>. We are not responsible for damage caused by misuse, overheating an empty vessel, harsh cleaning agents or normal wear such as kalai fading.</p>

      <h2>9. Intellectual property</h2>
      <p>The Tara Metals name, logo, text and original artwork on this website belong to Tara Metals. Stock photographs are used under their respective licences. Do not copy website content for commercial use without permission.</p>

      <h2>10. Limitation of liability</h2>
      <p>To the extent permitted by law, our total liability for any order is limited to the amount paid for that order. We are not liable for indirect losses such as lost profit or business interruption, or for delays caused by events beyond our reasonable control.</p>

      <h2>11. Governing law</h2>
      <p>These terms are governed by the laws of India. Courts at Pune, Maharashtra have exclusive jurisdiction.</p>

      <h2>12. Contact</h2>
      <p>Questions about these terms: {site.phoneDisplay} · <a href={`mailto:${site.email}`}>{site.email}</a>.</p>
    </LegalPage>
  );
}
