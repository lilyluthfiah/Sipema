import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/meeting-auth";
import {
  createMeetingMinute,
  getMeetingMinuteById,
  listMeetingMinutes,
  MeetingMinuteConflictError,
  MeetingMinuteInputError,
  parseCreateMeetingMinuteInput,
} from "@/lib/meeting-minutes";

function unauthorized() {
  return NextResponse.json(
    { success: false, message: "Silakan login untuk melanjutkan." },
    { status: 401 },
  );
}

export async function GET() {
  try {
    const user = await getAuthenticatedUser();
    if (!user) return unauthorized();
    if (!["Admin", "Sekretaris", "Karyawan"].includes(user.role)) {
      return NextResponse.json(
        { success: false, message: "Anda tidak memiliki akses melihat notulen." },
        { status: 403 },
      );
    }
    return NextResponse.json({
      success: true,
      data: { minutes: await listMeetingMinutes(user) },
    });
  } catch (error) {
    console.error("GET /api/meeting-minutes error:", error);
    return NextResponse.json(
      { success: false, message: "Daftar notulen tidak dapat dimuat." },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) return unauthorized();
    if (user.role !== "Sekretaris") {
      return NextResponse.json(
        { success: false, message: "Hanya Sekretaris yang dapat membuat draft notulen." },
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
    const input = parseCreateMeetingMinuteInput(body);
    const id = await createMeetingMinute(input.meetingId, input, user.id);
    const minute = await getMeetingMinuteById(id, user);
    return NextResponse.json(
      {
        success: true,
        message: "Draft notulen berhasil dibuat.",
        data: { minute },
      },
      { status: 201 },
    );
  } catch (error) {
    if (error instanceof MeetingMinuteInputError) {
      return NextResponse.json(
        { success: false, message: error.message },
        { status: 400 },
      );
    }
    if (error instanceof MeetingMinuteConflictError) {
      return NextResponse.json(
        { success: false, message: error.message },
        { status: 409 },
      );
    }
    console.error("POST /api/meeting-minutes error:", error);
    return NextResponse.json(
      { success: false, message: "Draft notulen tidak dapat dibuat." },
      { status: 500 },
    );
  }
}
