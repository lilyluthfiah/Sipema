import { NextResponse } from "next/server";
import type { RowDataPacket } from "mysql2/promise";
import { getAuthenticatedUser } from "@/lib/meeting-auth";
import pool from "@/lib/db";

export async function GET() {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json(
        { success: false, message: "Silakan login untuk melanjutkan." },
        { status: 401 },
      );
    }
    if (user.role !== "Admin" && user.role !== "Sekretaris") {
      return NextResponse.json(
        { success: false, message: "Anda tidak memiliki akses untuk melihat daftar karyawan." },
        { status: 403 },
      );
    }

    const [employees] = await pool.execute<RowDataPacket[]>(
      `SELECT u.id, u.nama AS name, u.username
       FROM users u
       INNER JOIN roles r ON r.id = u.role_id
       WHERE u.status = 'aktif' AND r.nama_role = 'Karyawan'
       ORDER BY u.nama`,
    );
    return NextResponse.json({
      success: true,
      data: { employees },
    });
  } catch (error) {
    console.error("GET /api/employees error:", error);
    return NextResponse.json(
      { success: false, message: "Daftar karyawan tidak dapat dimuat." },
      { status: 500 },
    );
  }
}
