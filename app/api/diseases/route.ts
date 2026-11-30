import { NextRequest } from "next/server";
import { getDb } from "@/lib/db";
import { getUserFromRequest, unauthorized } from "@/lib/auth";
import { v4 as uuidv4 } from "uuid";

export async function GET(req: NextRequest) {
  const payload = getUserFromRequest(req);
  if (!payload) return unauthorized();

  const db = getDb();
  const diseases = db
    .prepare("SELECT * FROM diseases WHERE user_id = ? ORDER BY added_at DESC")
    .all(payload.userId);

  return Response.json({ diseases });
}

export async function POST(req: NextRequest) {
  const payload = getUserFromRequest(req);
  if (!payload) return unauthorized();

  const { name, notes } = await req.json();
  if (!name) {
    return Response.json({ error: "Disease name is required" }, { status: 400 });
  }

  const id = uuidv4();
  const db = getDb();

  db.prepare(
    "INSERT INTO diseases (id, user_id, name, notes) VALUES (?, ?, ?, ?)"
  ).run(id, payload.userId, name, notes || null);

  const disease = db.prepare("SELECT * FROM diseases WHERE id = ?").get(id);
  return Response.json({ disease }, { status: 201 });
}

export async function DELETE(req: NextRequest) {
  const payload = getUserFromRequest(req);
  if (!payload) return unauthorized();

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) {
    return Response.json({ error: "Disease id is required" }, { status: 400 });
  }

  const db = getDb();
  db.prepare("DELETE FROM diseases WHERE id = ? AND user_id = ?").run(id, payload.userId);

  return Response.json({ message: "Deleted" });
}
