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
    const enr = db.enrollments[idx];
    db.enrollments[idx].status = "Paid";
    db.enrollments[idx].paymentId = paymentRef;

    // Create real-time Mentor notification
    const notif = {
      id: `notif-${Date.now()}`,
      type: "payment",
      title: `Payment Received: ₹${enr.amount}`,
      message: `${enr.studentName} (${enr.studentPhone || enr.studentEmail}) paid ₹${enr.amount} for ${enr.courseTitle} (${enr.enrollCode})`,
      read: false,
      createdAt: new Date().toISOString()
    };
    if (!db.notifications) db.notifications = [];
    db.notifications.unshift(notif);

    await writeDb(db);

    // Optional external webhook alert (Slack/Discord/Make/WhatsApp)
    const webhookUrl = process.env.MENTOR_WEBHOOK_URL;
    if (webhookUrl) {
      fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: `💰 ${notif.title} — ${notif.message}` })
      }).catch(() => {});
    }
  }

  return NextResponse.json({ status: true, paymentId: paymentRef });
}
