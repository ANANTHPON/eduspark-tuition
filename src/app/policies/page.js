import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function PoliciesPage() {
  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#111827] py-10 px-6">
      <div className="max-w-3xl mx-auto bg-white p-8 sm:p-10 rounded-3xl border border-slate-200 shadow-sm space-y-8">
        <Link href="/" className="inline-flex items-center gap-2 text-xs font-semibold text-indigo-600">
          <ArrowLeft className="w-4 h-4" /> Back to EduSpark
        </Link>

        <section id="terms" className="space-y-2">
          <h1 className="text-2xl font-extrabold">Terms &amp; Conditions</h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            By enrolling in EduSpark Online Tuition &amp; Motivation Classes, students agree to attend live batches respectfully and not redistribute recorded class materials or notes commercially.
          </p>
        </section>

        <section id="privacy" className="space-y-2 pt-6 border-t border-slate-100">
          <h2 className="text-xl font-extrabold">Privacy Policy</h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            We collect student name, email, and phone number solely for batch scheduling, class link sharing, and payment receipts. Payments are processed securely via Razorpay; we never store card or UPI credentials.
          </p>
        </section>

        <section id="refund" className="space-y-2 pt-6 border-t border-slate-100">
          <h2 className="text-xl font-extrabold">Refund &amp; Cancellation Policy</h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Students may request a full refund within 7 days of batch start if they are not satisfied after attending the first two live sessions. Approved refunds are processed back to the original payment method within 5–7 business days.
          </p>
        </section>

        <section id="contact" className="space-y-2 pt-6 border-t border-slate-100">
          <h2 className="text-xl font-extrabold">Contact Us</h2>
          <p className="text-sm text-slate-600">
            <strong>EduSpark Online Tuition &amp; Motivation</strong>
            <br />
            Phone / WhatsApp: +91 63834 00160
            <br />
            Email: pananth848@gmail.com
            <br />
            Location: Chennai, Tamil Nadu, India
          </p>
        </section>
      </div>
    </div>
  );
}
