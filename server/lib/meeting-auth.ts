import { cookies } from "next/headers";
import type { RowDataPacket } from "mysql2/promise";
import pool from "@/lib/db";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/session";
import type { UserRole } from "@/types";

interface AuthenticatedUserRow extends RowDataPacket {
  id: number;
  username: string;
  nama: string;
  status: "aktif" | "nonaktif";
  nama_role: UserRole;
}

export interface AuthenticatedUser {
  id: number;
  username: string;
  name: string;
  role: UserRole;
}

export async function getAuthenticatedUser(): Promise<AuthenticatedUser | null> {
  const cookieStore = await cookies();
  const session = verifySessionToken(
    cookieStore.get(SESSION_COOKIE_NAME)?.value,
  );
  if (!session) return null;

  const [rows] = await pool.execute<AuthenticatedUserRow[]>(
    `SELECT u.id, u.username, u.nama, u.status, r.nama_role
     FROM users u
     INNER JOIN roles r ON r.id = u.role_id
     WHERE u.id = ?
     LIMIT 1`,
    [session.sub],
  );
  const user = rows[0];
  if (!user || user.status !== "aktif") return null;

  return {
    id: user.id,
    username: user.username,
    name: user.nama,
    role: user.nama_role,
  };
}
