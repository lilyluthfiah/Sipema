import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/meeting-auth";
import {
  finalizeMeetingMinute,
  getMeetingMinuteById,
  MeetingMinuteConflictError,
  MeetingMinuteInputError,
  parseMeetingMinuteContent,
  parseMeetingMinuteId,
} from "@/lib/meeting-minutes";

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
        { success: false, message: "Hanya Sekretaris yang dapat memfinalisasi notulen." },
        { status: 403 },
      );
    }
    const id = parseMeetingMinuteId((await context.params).id);
    if (id === null) {
      return NextResponse.json(
        { success: false, message: "ID notulen tidak valid." },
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
    const content = parseMeetingMinuteContent(body);
    if (!(await finalizeMeetingMinute(id, content, user.id))) {
      return NextResponse.json(
        { success: false, message: "Notulen tidak ditemukan." },
        { status: 404 },
      );
    }
    const minute = await getMeetingMinuteById(id, user);
    return NextResponse.json({
      success: true,
      message: "Notulen berhasil difinalisasi.",
      data: { minute },
    });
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
    console.error("POST /api/meeting-minutes/[id]/finalize error:", error);
    return NextResponse.json(
      { success: false, message: "Notulen tidak dapat difinalisasi." },
      { status: 500 },
    );
  }
}
