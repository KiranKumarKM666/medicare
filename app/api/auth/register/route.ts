import { NextRequest } from "next/server";
import { getDb } from "@/lib/db";
import { generateToken } from "@/lib/auth";
import bcrypt from "bcryptjs";
import { v4 as uuidv4 } from "uuid";

export async function POST(req: NextRequest) {
  try {
    const { name, phone, age, password } = await req.json();

    if (!name || !phone || !password) {
      return Response.json(
        { error: "Name, phone, and password are required" },
        { status: 400 }
      );
    }

    const db = getDb();

    // Check if user already exists
    const existing = db.prepare("SELECT id FROM users WHERE phone = ?").get(phone);
    if (existing) {
      return Response.json(
        { error: "User with this phone number already exists" },
        { status: 409 }
      );
    }

    const id = uuidv4();
    const passwordHash = bcrypt.hashSync(password, 10);

    db.prepare(
      "INSERT INTO users (id, name, phone, age, password_hash) VALUES (?, ?, ?, ?, ?)"
    ).run(id, name, phone, age || null, passwordHash);

    const token = generateToken({ userId: id, phone });

    return Response.json({
      token,
      user: { id, name, phone, age },
    });
  } catch (error: unknown) {
    console.error("Register error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
