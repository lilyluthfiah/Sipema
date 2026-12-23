import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/meeting-auth";
import {
  deleteMeetingMinuteDraft,
  getMeetingMinuteById,
  MeetingMinuteConflictError,
  MeetingMinuteInputError,
  parseMeetingMinuteContent,
  parseMeetingMinuteId,
  updateMeetingMinuteDraft,
} from "@/lib/meeting-minutes";

type RouteContext = { params: Promise<{ id: string }> };

function unauthorized() {
  return NextResponse.json(
    { success: false, message: "Silakan login untuk melanjutkan." },
    { status: 401 },
  );
}

async function routeId(context: RouteContext) {
  return parseMeetingMinuteId((await context.params).id);
}

export async function GET(_request: Request, context: RouteContext) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) return unauthorized();
    const id = await routeId(context);
    if (id === null) {
      return NextResponse.json(
        { success: false, message: "ID notulen tidak valid." },
        { status: 400 },
      );
    }
    const minute = await getMeetingMinuteById(id, user);
    if (!minute) {
      return NextResponse.json(
        { success: false, message: "Notulen tidak ditemukan." },
        { status: 404 },
      );
    }
    return NextResponse.json({ success: true, data: { minute } });
  } catch (error) {
    console.error("GET /api/meeting-minutes/[id] error:", error);
    return NextResponse.json(
      { success: false, message: "Detail notulen tidak dapat dimuat." },
      { status: 500 },
    );
  }
}

export async function PUT(request: Request, context: RouteContext) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) return unauthorized();
    if (user.role !== "Sekretaris") {
      return NextResponse.json(
        { success: false, message: "Hanya Sekretaris yang dapat mengubah draft notulen." },
        { status: 403 },
      );
    }
    const id = await routeId(context);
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
    if (!(await updateMeetingMinuteDraft(id, content))) {
      return NextResponse.json(
        { success: false, message: "Notulen tidak ditemukan." },
        { status: 404 },
      );
    }
    const minute = await getMeetingMinuteById(id, user);
    return NextResponse.json({
      success: true,
      message: "Draft notulen berhasil disimpan.",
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
    console.error("PUT /api/meeting-minutes/[id] error:", error);
    return NextResponse.json(
      { success: false, message: "Draft notulen tidak dapat disimpan." },
      { status: 500 },
    );
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) return unauthorized();
    if (user.role !== "Sekretaris") {
      return NextResponse.json(
        { success: false, message: "Hanya Sekretaris yang dapat menghapus draft notulen." },
        { status: 403 },
      );
    }
    const id = await routeId(context);
    if (id === null) {
      return NextResponse.json(
        { success: false, message: "ID notulen tidak valid." },
        { status: 400 },
      );
    }
    if (!(await deleteMeetingMinuteDraft(id))) {
      return NextResponse.json(
        { success: false, message: "Notulen tidak ditemukan." },
        { status: 404 },
      );
    }
    return NextResponse.json({
      success: true,
      message: "Draft notulen berhasil dihapus.",
    });
  } catch (error) {
    if (error instanceof MeetingMinuteConflictError) {
      return NextResponse.json(
        { success: false, message: error.message },
        { status: 409 },
      );
    }
    console.error("DELETE /api/meeting-minutes/[id] error:", error);
    return NextResponse.json(
      { success: false, message: "Draft notulen tidak dapat dihapus." },
      { status: 500 },
    );
  }
}
