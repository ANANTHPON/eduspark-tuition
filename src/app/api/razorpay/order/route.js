import { NextResponse } from "next/server";

export async function POST(req) {
  const body = await req.json();
  const amountInr = Number(body.amount);
  const receipt = String(body.receipt || `edu_${Date.now()}`);
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;

  if (keyId && keySecret && !keyId.includes("xxxxx")) {
    const auth = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
    const rzpRes = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Basic ${auth}` },
      body: JSON.stringify({ amount: Math.round(amountInr * 100), currency: "INR", receipt })
    });
    const rzpData = await rzpRes.json();
    if (!rzpRes.ok) {
      return NextResponse.json({ status: false, message: "Razorpay error" }, { status: 400 });
    }
    return NextResponse.json({ status: true, mode: "razorpay", keyId, order: rzpData });
  }

  return NextResponse.json({
    status: true,
    mode: "simulator",
    order: { id: `order_sim_${Date.now()}`, amount: Math.round(amountInr * 100), currency: "INR" }
  });
}
