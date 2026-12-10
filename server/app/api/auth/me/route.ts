import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import pool from "@/lib/db";
import {
  SESSION_COOKIE_NAME,
  clearSessionCookie,
  redirectPathForRole,
  verifySessionToken,
} from "@/lib/session";
import type { UserRole } from "@/types";
import type { RowDataPacket } from "mysql2/promise";

interface UserRow extends RowDataPacket {
  id: number;
  username: string;
  nama: string;
  status: "aktif" | "nonaktif";
  nama_role: UserRole;
}

export async function GET() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  const session = verifySessionToken(token);

  if (!session) {
    const response = NextResponse.json(
      { success: false, message: "Belum terautentikasi" },
      { status: 401 }
    );
    clearSessionCookie(response);
    return response;
  }

  try {
    // Ambil ulang user & role dari database (sumber kebenaran), bukan dari input/cookie saja.
    const [rows] = await pool.query<UserRow[]>(
      `SELECT u.id, u.username, u.nama, u.status, r.nama_role
       FROM users u
       INNER JOIN roles r ON r.id = u.role_id
       WHERE u.id = ?
       LIMIT 1`,
      [session.sub]
    );

    const user = rows[0];
    if (!user || user.status !== "aktif") {
      const response = NextResponse.json(
        { success: false, message: "Sesi tidak valid" },
        { status: 401 }
      );
      clearSessionCookie(response);
      return response;
    }

    const role = user.nama_role;
    return NextResponse.json({
      success: true,
      data: {
        user: {
          id: user.id,
          username: user.username,
          nama: user.nama,
          role,
        },
        redirect: redirectPathForRole(role),
      },
    });
  } catch (error) {
    const detail = error instanceof Error ? error.message : "Unknown error";
    console.error("Auth me error:", detail);
    return NextResponse.json(
      { success: false, message: "Terjadi kesalahan pada server" },
      { status: 500 }
    );
  }
}
