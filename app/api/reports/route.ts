import { NextRequest } from "next/server";
import { getDb } from "@/lib/db";
import { getUserFromRequest, unauthorized } from "@/lib/auth";
import { v4 as uuidv4 } from "uuid";

export async function GET(req: NextRequest) {
  const payload = getUserFromRequest(req);
  if (!payload) return unauthorized();

  const db = getDb();
  const reports = db
    .prepare("SELECT * FROM reports WHERE user_id = ? ORDER BY uploaded_at DESC")
    .all(payload.userId);

  return Response.json({ reports });
}

export async function POST(req: NextRequest) {
  const payload = getUserFromRequest(req);
  if (!payload) return unauthorized();

  const { name, type, date, fileData, fileType } = await req.json();
  if (!name || !fileData) {
    return Response.json({ error: "name and fileData are required" }, { status: 400 });
  }

  const id = uuidv4();
  const db = getDb();

  db.prepare(
    "INSERT INTO reports (id, user_id, name, type, date, file_data, file_type) VALUES (?, ?, ?, ?, ?, ?, ?)"
  ).run(
    id,
    payload.userId,
    name,
    type || "Lab Report",
    date || new Date().toISOString().split("T")[0],
    fileData,
    fileType || "application/octet-stream"
  );

  const report = db.prepare("SELECT * FROM reports WHERE id = ?").get(id);
  return Response.json({ report }, { status: 201 });
}

export async function DELETE(req: NextRequest) {
  const payload = getUserFromRequest(req);
  if (!payload) return unauthorized();

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) {
    return Response.json({ error: "Report id is required" }, { status: 400 });
  }

  const db = getDb();
  db.prepare("DELETE FROM reports WHERE id = ? AND user_id = ?").run(id, payload.userId);

  return Response.json({ message: "Deleted" });
}
