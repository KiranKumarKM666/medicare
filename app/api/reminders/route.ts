import { NextRequest } from "next/server";
import { getDb } from "@/lib/db";
import { getUserFromRequest, unauthorized } from "@/lib/auth";
import { v4 as uuidv4 } from "uuid";

export async function GET(req: NextRequest) {
  const payload = getUserFromRequest(req);
  if (!payload) return unauthorized();

  const db = getDb();
  const reminders = db
    .prepare("SELECT * FROM reminders WHERE user_id = ? ORDER BY created_at DESC")
    .all(payload.userId);

  return Response.json({ reminders });
}

export async function POST(req: NextRequest) {
  const payload = getUserFromRequest(req);
  if (!payload) return unauthorized();

  const { medicineId, medicineName, medicineDosage, time, whatsappEnabled, notificationEnabled } =
    await req.json();

  if (!medicineId || !time) {
    return Response.json({ error: "medicineId and time are required" }, { status: 400 });
  }

  const id = uuidv4();
  const db = getDb();

  db.prepare(
    `INSERT INTO reminders (id, user_id, medicine_id, medicine_name, medicine_dosage, time, whatsapp_enabled, notification_enabled)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    id,
    payload.userId,
    medicineId,
    medicineName || "",
    medicineDosage || "",
    time,
    whatsappEnabled ? 1 : 0,
    notificationEnabled !== false ? 1 : 0
  );

  const reminder = db.prepare("SELECT * FROM reminders WHERE id = ?").get(id);
  return Response.json({ reminder }, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  const payload = getUserFromRequest(req);
  if (!payload) return unauthorized();

  const { id, enabled, whatsappEnabled } = await req.json();
  if (!id) {
    return Response.json({ error: "Reminder id is required" }, { status: 400 });
  }

  const db = getDb();
  if (typeof enabled === "boolean") {
    db.prepare("UPDATE reminders SET enabled = ? WHERE id = ? AND user_id = ?").run(
      enabled ? 1 : 0,
      id,
      payload.userId
    );
  }
  if (typeof whatsappEnabled === "boolean") {
    db.prepare("UPDATE reminders SET whatsapp_enabled = ? WHERE id = ? AND user_id = ?").run(
      whatsappEnabled ? 1 : 0,
      id,
      payload.userId
    );
  }

  const reminder = db.prepare("SELECT * FROM reminders WHERE id = ?").get(id);
  return Response.json({ reminder });
}

export async function DELETE(req: NextRequest) {
  const payload = getUserFromRequest(req);
  if (!payload) return unauthorized();

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) {
    return Response.json({ error: "Reminder id is required" }, { status: 400 });
  }

  const db = getDb();
  db.prepare("DELETE FROM reminders WHERE id = ? AND user_id = ?").run(id, payload.userId);

  return Response.json({ message: "Deleted" });
}
