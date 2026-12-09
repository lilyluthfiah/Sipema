import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import pool from "@/lib/db";
import {
  createSessionToken,
  redirectPathForRole,
  setSessionCookie,
} from "@/lib/session";
import type { UserRole } from "@/types";
import type { RowDataPacket } from "mysql2/promise";

interface UserRow extends RowDataPacket {
  id: number;
  username: string;
  nama: string;
  password_hash: string;
  status: "aktif" | "nonaktif";
  nama_role: UserRole;
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { success: false, message: "Body request harus berupa JSON yang valid" },
      { status: 400 }
    );
  }

  const { username, password } = (body ?? {}) as {
    username?: unknown;
    password?: unknown;
  };

  if (typeof username !== "string" || typeof password !== "string") {
    return NextResponse.json(
      { success: false, message: "Username dan password wajib diisi" },
      { status: 400 }
    );
  }

  const trimmedUsername = username.trim();
  if (!trimmedUsername || !password) {
    return NextResponse.json(
      { success: false, message: "Username dan password wajib diisi" },
      { status: 400 }
    );
  }

  try {
    const [rows] = await pool.query<UserRow[]>(
      `SELECT u.id, u.username, u.nama, u.password_hash, u.status, r.nama_role
       FROM users u
       INNER JOIN roles r ON r.id = u.role_id
       WHERE u.username = ?
       LIMIT 1`,
      [trimmedUsername]
    );

    const user = rows[0];
    // Pesan sengaja sama untuk mencegah enumerasi username.
    if (!user) {
      return NextResponse.json(
        { success: false, message: "Username atau password salah" },
        { status: 401 }
      );
    }

    const passwordMatch = await bcrypt.compare(password, user.password_hash);
    if (!passwordMatch) {
      return NextResponse.json(
        { success: false, message: "Username atau password salah" },
        { status: 401 }
      );
    }

    if (user.status !== "aktif") {
      return NextResponse.json(
        { success: false, message: "Akun tidak aktif" },
        { status: 403 }
      );
    }

    const role = user.nama_role; // role diambil dari database, bukan input pengguna
    const redirect = redirectPathForRole(role);
    const token = createSessionToken({
      sub: user.id,
      username: user.username,
      role,
    });

    // Catat waktu login terakhir (best-effort, tidak menggagalkan login).
    try {
      await pool.query("UPDATE users SET last_login_at = NOW() WHERE id = ?", [
        user.id,
      ]);
    } catch {
      // abaikan kegagalan update last_login_at
    }

    const response = NextResponse.json({
      success: true,
      message: "Login berhasil",
      data: {
        user: {
          id: user.id,
          username: user.username,
          nama: user.nama,
          role,
        },
        redirect,
      },
    });

    setSessionCookie(response, token);
    return response;
  } catch (error) {
    const detail = error instanceof Error ? error.message : "Unknown error";
    // Jangan bocorkan detail internal ke klien; log di server.
    console.error("Login error:", detail);
    return NextResponse.json(
      { success: false, message: "Terjadi kesalahan pada server" },
      { status: 500 }
    );
  }
}
