import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/meeting-auth";
import {
  createFollowUp,
  FollowUpInputError,
  listFollowUps,
  parseFollowUpInput,
} from "@/lib/follow-ups";

function unauthorized() {
  return NextResponse.json(
    { success: false, message: "Silakan login untuk melanjutkan." },
    { status: 401 },
  );
}

function canManageFollowUps(role: string) {
  return role === "Admin" || role === "Sekretaris";
}

export async function GET() {
  try {
    const user = await getAuthenticatedUser();
    if (!user) return unauthorized();
    if (!["Admin", "Sekretaris", "Karyawan"].includes(user.role)) {
      return NextResponse.json(
        { success: false, message: "Anda tidak memiliki akses melihat tindak lanjut." },
        { status: 403 },
      );
    }
    return NextResponse.json({
      success: true,
      data: { followUps: await listFollowUps(user) },
    });
  } catch (error) {
    console.error("GET /api/follow-ups error:", error);
    return NextResponse.json(
      { success: false, message: "Data tindak lanjut tidak dapat dimuat." },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) return unauthorized();
    if (!canManageFollowUps(user.role)) {
      return NextResponse.json(
        { success: false, message: "Anda tidak memiliki akses membuat tindak lanjut." },
        { status: 403 },
      );
    }

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { success: false, message: "Body request harus berupa JSON yang valid." },
        { status: 400 },
      );
    }
    const input = parseFollowUpInput(body);
    const id = await createFollowUp(input, user.id);
    return NextResponse.json(
      { success: true, message: "Tindak lanjut berhasil dibuat.", data: { id } },
      { status: 201 },
    );
  } catch (error) {
    if (error instanceof FollowUpInputError) {
      return NextResponse.json(
        { success: false, message: error.message },
        { status: 400 },
      );
    }
    console.error("POST /api/follow-ups error:", error);
    return NextResponse.json(
      { success: false, message: "Tindak lanjut tidak dapat dibuat." },
      { status: 500 },
    );
  }
}
