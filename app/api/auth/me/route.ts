import { NextRequest } from "next/server";
import { getDb } from "@/lib/db";
import { getUserFromRequest, unauthorized } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const payload = getUserFromRequest(req);
  if (!payload) return unauthorized();

  const db = getDb();
  const user = db
    .prepare("SELECT id, name, phone, age, created_at FROM users WHERE id = ?")
    .get(payload.userId);

  if (!user) return unauthorized();

  return Response.json({ user });
}

export async function PUT(req: NextRequest) {
  const payload = getUserFromRequest(req);
  if (!payload) return unauthorized();

  const { name, age } = await req.json();
  const db = getDb();

  db.prepare("UPDATE users SET name = COALESCE(?, name), age = COALESCE(?, age) WHERE id = ?").run(
    name || null,
    age || null,
    payload.userId
  );

  const user = db
    .prepare("SELECT id, name, phone, age FROM users WHERE id = ?")
    .get(payload.userId);

  return Response.json({ user });
}

export async function DELETE(req: NextRequest) {
  const payload = getUserFromRequest(req);
  if (!payload) return unauthorized();

  const db = getDb();
  db.prepare("DELETE FROM users WHERE id = ?").run(payload.userId);

  return Response.json({ message: "Account deleted" });
}
