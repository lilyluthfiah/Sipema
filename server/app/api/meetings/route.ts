import { NextResponse } from "next/server";
import {
  getAuthenticatedUser,
  type AuthenticatedUser,
} from "@/lib/meeting-auth";
import {
  createMeeting,
  getMeetingById,
  MeetingInputError,
  parseMeetingFilters,
  parseMeetingInput,
  listMeetings,
} from "@/lib/meetings";

function unauthorized() {
  return NextResponse.json(
    { success: false, message: "Silakan login untuk melanjutkan." },
    { status: 401 },
  );
}

function canManageMeetings(user: AuthenticatedUser) {
  return user.role === "Admin" || user.role === "Sekretaris";
}

export async function GET(request: Request) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) return unauthorized();
    const filters = parseMeetingFilters(
      new URL(request.url).searchParams,
    );
    const meetings = await listMeetings(filters, user);
    return NextResponse.json({
      success: true,
      data: { meetings },
    });
  } catch (error) {
    if (error instanceof MeetingInputError) {
      return NextResponse.json(
        { success: false, message: error.message },
        { status: 400 },
      );
    }
    console.error("GET /api/meetings error:", error);
    return NextResponse.json(
      { success: false, message: "Data meeting tidak dapat dimuat." },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) return unauthorized();
    if (!canManageMeetings(user)) {
      return NextResponse.json(
        { success: false, message: "Anda tidak memiliki akses untuk membuat meeting." },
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
    const input = parseMeetingInput(body);
    const id = await createMeeting(
      { ...input, status: "terjadwal" },
      user.id,
    );
    const meeting = await getMeetingById(id, user);
    return NextResponse.json(
      {
        success: true,
        message: "Meeting berhasil dibuat.",
        data: { meeting },
      },
      { status: 201 },
    );
  } catch (error) {
    if (error instanceof MeetingInputError) {
      return NextResponse.json(
        { success: false, message: error.message },
        { status: 400 },
      );
    }
    console.error("POST /api/meetings error:", error);
    return NextResponse.json(
      { success: false, message: "Meeting tidak dapat dibuat." },
      { status: 500 },
    );
  }
}
