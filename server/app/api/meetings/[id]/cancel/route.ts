import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/meeting-auth";
import {
  cancelMeeting,
  getMeetingById,
  MeetingStateError,
  parseMeetingId,
} from "@/lib/meetings";
import {
  MeetingCancellationInputError,
  parseMeetingCancellationReason,
} from "@/lib/meeting-cancellation";

type RouteContext = { params: Promise<{ id: string }> };

export async function POST(request: Request, context: RouteContext) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json(
        { success: false, message: "Silakan login untuk melanjutkan." },
        { status: 401 },
      );
    }
    if (user.role !== "Sekretaris") {
      return NextResponse.json(
        { success: false, message: "Hanya Sekretaris yang dapat membatalkan meeting." },
        { status: 403 },
      );
    }

    const { id: rawId } = await context.params;
    const id = parseMeetingId(rawId);
    if (id === null) {
      return NextResponse.json(
        { success: false, message: "ID meeting tidak valid." },
        { status: 400 },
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
    const reason = parseMeetingCancellationReason(body);
    if (!(await cancelMeeting(id, reason, user.id))) {
      return NextResponse.json(
        { success: false, message: "Meeting tidak ditemukan." },
        { status: 404 },
      );
    }

    const meeting = await getMeetingById(id, user);
    return NextResponse.json({
      success: true,
      message: "Meeting berhasil dibatalkan.",
      data: { meeting },
    });
  } catch (error) {
    if (error instanceof MeetingCancellationInputError) {
      return NextResponse.json(
        { success: false, message: error.message },
        { status: 400 },
      );
    }
    if (error instanceof MeetingStateError) {
      return NextResponse.json(
        { success: false, message: error.message },
        { status: 409 },
      );
    }
    console.error("POST /api/meetings/[id]/cancel error:", error);
    return NextResponse.json(
      { success: false, message: "Meeting tidak dapat dibatalkan." },
      { status: 500 },
    );
  }
}
