import { NextResponse } from "next/server";
import type { RowDataPacket } from "mysql2/promise";
import { getAuthenticatedUser } from "@/lib/meeting-auth";
import pool from "@/lib/db";

interface CountRow extends RowDataPacket {
  count: number | string;
}

interface FollowUpCountRow extends RowDataPacket {
  pending: number | string | null;
  completed: number | string | null;
}

function bulanBerjalan(value: string | null) {
  const month = value ?? new Date().toISOString().slice(0, 7);
  const match = /^(\d{4})-(\d{2})$/.exec(month);
  if (!match) return null;
  const year = Number(match[1]);
  const monthNumber = Number(match[2]);
  if (
    year < 1000 ||
    year > 9999 ||
    monthNumber < 1 ||
    monthNumber > 12 ||
    (year === 9999 && monthNumber === 12)
  ) {
    return null;
  }
  const start = `${match[1]}-${match[2]}-01`;
  const next = new Date(Date.UTC(year, monthNumber, 1))
    .toISOString()
    .slice(0, 10);
  return { start, next };
}

export async function GET(request: Request) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json(
        { success: false, message: "Silakan login untuk melanjutkan." },
        { status: 401 },
      );
    }
    if (user.role !== "Admin") {
      return NextResponse.json(
        { success: false, message: "Anda tidak memiliki akses melihat statistik Admin." },
        { status: 403 },
      );
    }

    const period = bulanBerjalan(new URL(request.url).searchParams.get("month"));
    if (!period) {
      return NextResponse.json(
        { success: false, message: "Bulan statistik tidak valid." },
        { status: 400 },
      );
    }

    const [meetingRows] = await pool.execute<CountRow[]>(
      `SELECT COUNT(*) AS count
       FROM meetings
       WHERE meeting_date >= ? AND meeting_date < ?`,
      [period.start, period.next],
    );
    const [followUpRows] = await pool.execute<FollowUpCountRow[]>(
      `SELECT
         SUM(status <> 'selesai') AS pending,
         SUM(status = 'selesai') AS completed
       FROM follow_ups`,
    );
    const [userRows] = await pool.execute<CountRow[]>(
      "SELECT COUNT(*) AS count FROM users",
    );

    return NextResponse.json({
      success: true,
      data: {
        meetingsThisMonth: Number(meetingRows[0]?.count ?? 0),
        followUpsPending: Number(followUpRows[0]?.pending ?? 0),
        followUpsCompleted: Number(followUpRows[0]?.completed ?? 0),
        registeredUsers: Number(userRows[0]?.count ?? 0),
      },
    });
  } catch (error) {
    console.error("GET /api/admin/dashboard-stats error:", error);
    return NextResponse.json(
      { success: false, message: "Statistik Admin tidak dapat dimuat." },
      { status: 500 },
    );
  }
}
