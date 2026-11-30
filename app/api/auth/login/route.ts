import { NextRequest } from "next/server";
import { getDb } from "@/lib/db";
import { generateToken } from "@/lib/auth";
import bcrypt from "bcryptjs";

export async function POST(req: NextRequest) {
  try {
    const { phone, password } = await req.json();

    if (!phone || !password) {
      return Response.json(
        { error: "Phone and password are required" },
        { status: 400 }
      );
    }

    const db = getDb();
    const user = db
      .prepare("SELECT * FROM users WHERE phone = ?")
      .get(phone) as { id: string; name: string; phone: string; age: string; password_hash: string } | undefined;

    if (!user) {
      return Response.json({ error: "Invalid credentials" }, { status: 401 });
    }

    const valid = bcrypt.compareSync(password, user.password_hash);
    if (!valid) {
      return Response.json({ error: "Invalid credentials" }, { status: 401 });
    }

    const token = generateToken({ userId: user.id, phone: user.phone });

    return Response.json({
      token,
      user: { id: user.id, name: user.name, phone: user.phone, age: user.age },
    });
  } catch (error: unknown) {
    console.error("Login error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
