import { NextRequest } from "next/server";
import { getDb } from "@/lib/db";
import { getUserFromRequest, unauthorized } from "@/lib/auth";
import { v4 as uuidv4 } from "uuid";

export async function GET(req: NextRequest) {
  const payload = getUserFromRequest(req);
  if (!payload) return unauthorized();

  const db = getDb();
  const medicines = db
    .prepare("SELECT * FROM medicines WHERE user_id = ? ORDER BY added_at DESC")
    .all(payload.userId);

  return Response.json({ medicines });
}

export async function POST(req: NextRequest) {
  const payload = getUserFromRequest(req);
  if (!payload) return unauthorized();

  const { name, dosage, time, timing, foodTiming } = await req.json();
  if (!name || !dosage || !time || !timing) {
    return Response.json({ error: "name, dosage, time, timing are required" }, { status: 400 });
  }

  const id = uuidv4();
  const db = getDb();

  db.prepare(
    "INSERT INTO medicines (id, user_id, name, dosage, time, timing, food_timing) VALUES (?, ?, ?, ?, ?, ?, ?)"
  ).run(id, payload.userId, name, dosage, time, timing, foodTiming || "");

  const medicine = db.prepare("SELECT * FROM medicines WHERE id = ?").get(id);
  return Response.json({ medicine }, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  const payload = getUserFromRequest(req);
  if (!payload) return unauthorized();

  const { id, taken } = await req.json();
  if (!id) {
    return Response.json({ error: "Medicine id is required" }, { status: 400 });
  }

  const db = getDb();
  db.prepare("UPDATE medicines SET taken = ? WHERE id = ? AND user_id = ?").run(
    taken ? 1 : 0,
    id,
    payload.userId
  );

  const medicine = db.prepare("SELECT * FROM medicines WHERE id = ?").get(id);
  return Response.json({ medicine });
}

export async function DELETE(req: NextRequest) {
  const payload = getUserFromRequest(req);
  if (!payload) return unauthorized();

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) {
    return Response.json({ error: "Medicine id is required" }, { status: 400 });
  }

  const db = getDb();
  db.prepare("DELETE FROM medicines WHERE id = ? AND user_id = ?").run(id, payload.userId);

  return Response.json({ message: "Deleted" });
}
