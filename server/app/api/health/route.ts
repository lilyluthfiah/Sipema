import { NextResponse } from "next/server";
import pool from "@/lib/db";

export async function GET() {
  let connection;
  try {
    connection = await pool.getConnection();
    await connection.ping();
    return NextResponse.json({
      success: true,
      message: "Database terhubung",
      data: { database: "up" },
    });
  } catch (error) {
    const detail = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json(
      {
        success: false,
        message: "Database tidak terhubung",
        data: { database: "down", detail },
      },
      { status: 500 }
    );
  } finally {
    connection?.release();
  }
}
