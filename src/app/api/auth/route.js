import { NextResponse } from "next/server";

export async function POST(req) {
  const body = await req.json();
  const pin = String(body.pin || "");
  const expected = process.env.MENTOR_PIN || "1234";
  if (pin !== expected) {
    return NextResponse.json({ status: false, message: "Invalid Mentor PIN" }, { status: 401 });
  }
  return NextResponse.json({ status: true });
}
