import type { Metadata } from "next";
import LegalPage from "@/components/LegalPage";
import { fullAddress, site } from "@/lib/site";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Privacy Policy",
  description: "How TARA METAL collects, uses and protects information shared through this website, WhatsApp, phone and email.",
  path: "/privacy-policy",
});

export default function PrivacyPolicyPage() {
  return (
    <LegalPage title="Privacy Policy" path="/privacy-policy" intro="We keep this simple: we only use your details to answer your enquiry and fulfil your order.">
      <h2>1. Who we are</h2>
      <p>
        This website is operated by {site.legalName} (&quot;TARA METAL&quot;, &quot;we&quot;, &quot;us&quot;), {fullAddress}. For any privacy
        question, contact us at <a href={`mailto:${site.email}`}>{site.email}</a> or {site.phoneDisplay}.
      </p>

      <h2>2. What this website collects</h2>
      <ul>
        <li><strong>No accounts, no online payments and no database.</strong> The website does not store the details you type into the enquiry form.</li>
        <li>When you use an &quot;Enquire Now&quot; button or the contact form, your details are placed into a WhatsApp message on your own device. They reach us only if you choose to send that message.</li>
        <li>We use Google Analytics to understand which pages visitors view and which devices they use.</li>
        <li>We use Microsoft Clarity to see how visitors click, scroll and navigate through heatmaps and session recordings. These tools may use cookies and share usage data with Google and Microsoft. See the <a href="https://privacy.microsoft.com/privacystatement">Microsoft Privacy Statement</a>.</li>
        <li>Our hosting provider may keep standard server logs (IP address, browser, time of request) for security and performance.</li>
      </ul>

      <h2>3. Information you send us directly</h2>
      <p>When you contact us by WhatsApp, phone, email or in person, we may receive your name, business name, phone number, email, city, GSTIN, delivery address and order details.</p>

      <h2>4. How we use your information</h2>
      <ul>
        <li>To reply to enquiries and send quotations, photos and catalogues.</li>
        <li>To process, invoice, pack and deliver orders, and to handle returns or claims.</li>
        <li>To meet legal, tax and accounting obligations (for example GST records).</li>
        <li>To occasionally share new stock or festive offers with existing buyers. You can ask us to stop at any time.</li>
      </ul>

      <h2>5. Sharing</h2>
      <p>
        We do not sell or rent your personal information. In addition to the analytics described above, we share what is needed with transport and courier partners (to deliver your order),
        banks and payment providers (to receive payment), our accountants, and authorities where required by law.
        WhatsApp messages are handled under WhatsApp&apos;s own privacy policy.
      </p>

      <h2>6. Retention and security</h2>
      <p>We keep order and invoice records for as long as tax laws require, and enquiry chats for as long as they are useful to serve you. We take reasonable steps to protect information in our possession.</p>

      <h2>7. Your choices and rights</h2>
      <p>
        You can ask us to access, correct or delete your personal information, or to stop sending you updates, by writing to
        {" "}<a href={`mailto:${site.email}`}>{site.email}</a>. We will respond in line with applicable Indian law, including the Information Technology Act, 2000
        and the Digital Personal Data Protection Act, 2023 as it comes into force.
      </p>

      <h2>8. Cookies</h2>
      <p>Cookies are used only when analytics is enabled. You can block or delete cookies in your browser settings; the website will still work.</p>

      <h2>9. Third-party links</h2>
      <p>This site links to WhatsApp, Google Maps, IndiaMART and social media. Their privacy practices are their own.</p>

      <h2>10. Changes</h2>
      <p>We may update this policy from time to time. The &quot;Last updated&quot; date above shows the latest version.</p>
    </LegalPage>
  );
}
