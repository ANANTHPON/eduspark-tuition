import { NextResponse } from "next/server";
import { readDb, writeDb } from "@/lib/db";

export async function GET() {
  const db = await readDb();
  const notifications = db.notifications || [];
  const unreadCount = notifications.filter((n) => !n.read).length;
  return NextResponse.json({ status: true, data: notifications, unreadCount });
}

export async function PATCH() {
  const db = await readDb();
  db.notifications = (db.notifications || []).map((n) => ({ ...n, read: true }));
  await writeDb(db);
  return NextResponse.json({ status: true });
}
