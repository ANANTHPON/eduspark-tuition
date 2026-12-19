"use client";

import { useState } from "react";
import { CreditCard, Lock, ShieldCheck, Smartphone, X } from "lucide-react";

export function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (typeof window === "undefined") return resolve(false);
    if (window.Razorpay) return resolve(true);
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function RazorpayModal({
  open,
  merchantName,
  description,
  amountInr,
  onClose,
  onConfirmTestPayment
}) {
  const [method, setMethod] = useState("upi");
  const [processing, setProcessing] = useState(false);

  if (!open) return null;

  function handlePay() {
    setProcessing(true);
    setTimeout(() => {
      setProcessing(false);
      onConfirmTestPayment();
    }, 700);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm rounded-2xl bg-white text-[#111827] shadow-2xl overflow-hidden"
      >
        {/* Razorpay Blue Header */}
        <div className="bg-[#072654] text-white p-5 flex items-start justify-between">
          <div>
            <p className="text-[10px] uppercase tracking-widest text-sky-300 font-bold">
              Razorpay Test Mode
            </p>
            <h3 className="font-extrabold text-base mt-1">{merchantName}</h3>
            <p className="text-xs text-slate-300 mt-0.5">{description}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg bg-white/10 hover:bg-white/20"
            aria-label="Close Razorpay modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 border border-slate-200">
            <span className="text-xs font-semibold text-slate-600">Amount Payable</span>
            <span className="text-xl font-extrabold text-[#072654]">
              ₹{Number(amountInr).toLocaleString()}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setMethod("upi")}
              className={`p-3 rounded-xl border text-xs font-semibold flex items-center gap-2 transition ${
                method === "upi"
                  ? "border-[#2B84EA] bg-sky-50 text-[#072654]"
                  : "border-slate-200 text-slate-600"
              }`}
            >
              <Smartphone className="w-4 h-4 text-[#2B84EA]" /> UPI / QR
            </button>
            <button
              type="button"
              onClick={() => setMethod("card")}
              className={`p-3 rounded-xl border text-xs font-semibold flex items-center gap-2 transition ${
                method === "card"
                  ? "border-[#2B84EA] bg-sky-50 text-[#072654]"
                  : "border-slate-200 text-slate-600"
              }`}
            >
              <CreditCard className="w-4 h-4 text-[#2B84EA]" /> Card
            </button>
          </div>

          <button
            type="button"
            disabled={processing}
            onClick={handlePay}
            className="w-full py-3 rounded-xl bg-[#2B84EA] hover:bg-[#1D6FD0] disabled:opacity-60 text-white text-sm font-bold flex items-center justify-center gap-2 transition"
          >
            <Lock className="w-4 h-4" />
            {processing ? "Verifying Payment..." : `Pay ₹${Number(amountInr).toLocaleString()}`}
          </button>

          <p className="text-[10px] text-center text-slate-400 flex items-center justify-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            Secured by Razorpay • Add real keys in .env.local for live mode
          </p>
        </div>
      </div>
    </div>
  );
}
