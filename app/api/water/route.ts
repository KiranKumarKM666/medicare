import { NextRequest } from "next/server";
import { getDb } from "@/lib/db";
import { getUserFromRequest, unauthorized } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const payload = getUserFromRequest(req);
  if (!payload) return unauthorized();

  const db = getDb();
  const { searchParams } = new URL(req.url);
  const days = parseInt(searchParams.get("days") || "7", 10);

  const records = db
    .prepare(
      "SELECT date, glasses FROM water_intake WHERE user_id = ? ORDER BY date DESC LIMIT ?"
    )
    .all(payload.userId, days);

  return Response.json({ records });
}

export async function POST(req: NextRequest) {
  const payload = getUserFromRequest(req);
  if (!payload) return unauthorized();

  const { date, glasses } = await req.json();
  const dateStr = date || new Date().toISOString().split("T")[0];

  if (typeof glasses !== "number") {
    return Response.json({ error: "glasses (number) is required" }, { status: 400 });
  }

  const db = getDb();
  db.prepare(
    `INSERT INTO water_intake (user_id, date, glasses) VALUES (?, ?, ?)
     ON CONFLICT(user_id, date) DO UPDATE SET glasses = excluded.glasses`
  ).run(payload.userId, dateStr, glasses);

  return Response.json({ date: dateStr, glasses });
}
