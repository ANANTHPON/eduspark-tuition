import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { readDb, writeDb } from "@/lib/db";

export async function POST(req) {
  const body = await req.json();
  const { mode, enrollmentId, razorpay_order_id, razorpay_payment_id, razorpay_signature } = body;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;

  if (mode === "razorpay" && keySecret && !keySecret.includes("xxxxx")) {
    const expected = crypto
      .createHmac("sha256", keySecret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");
    if (expected !== razorpay_signature) {
      return NextResponse.json({ status: false, message: "Invalid signature" }, { status: 400 });
    }
  }

  const db = await readDb();
  const paymentRef = razorpay_payment_id || `pay_sim_${Date.now()}`;
  const idx = db.enrollments.findIndex((e) => e.id === enrollmentId);
  if (idx !== -1) {
    db.enrollments[idx].status = "Paid";
    db.enrollments[idx].paymentId = paymentRef;
    await writeDb(db);
  }

  return NextResponse.json({ status: true, paymentId: paymentRef });
}
