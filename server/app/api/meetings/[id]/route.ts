import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/meeting-auth";
import {
  deleteMeeting,
  getMeetingById,
  MeetingDeleteError,
  MeetingInputError,
  MeetingStateError,
  parseMeetingId,
  parseMeetingInput,
  updateMeeting,
} from "@/lib/meetings";
import type { AuthenticatedUser } from "@/lib/meeting-auth";

type RouteContext = { params: Promise<{ id: string }> };

function unauthorized() {
  return NextResponse.json(
    { success: false, message: "Silakan login untuk melanjutkan." },
    { status: 401 },
  );
}

function canManageMeetings(user: AuthenticatedUser) {
  return user.role === "Admin" || user.role === "Sekretaris";
}

async function routeId(context: RouteContext) {
  const { id } = await context.params;
  return parseMeetingId(id);
}

export async function GET(_request: Request, context: RouteContext) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) return unauthorized();
    const id = await routeId(context);
    if (id === null) {
      return NextResponse.json(
        { success: false, message: "ID meeting tidak valid." },
        { status: 400 },
      );
    }
    const meeting = await getMeetingById(id, user);
    if (!meeting) {
      return NextResponse.json(
        { success: false, message: "Meeting tidak ditemukan." },
        { status: 404 },
      );
    }
    return NextResponse.json({ success: true, data: { meeting } });
  } catch (error) {
    console.error("GET /api/meetings/[id] error:", error);
    return NextResponse.json(
      { success: false, message: "Detail meeting tidak dapat dimuat." },
      { status: 500 },
    );
  }
}

export async function PUT(request: Request, context: RouteContext) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) return unauthorized();
    if (!canManageMeetings(user)) {
      return NextResponse.json(
        { success: false, message: "Anda tidak memiliki akses untuk mengubah meeting." },
        { status: 403 },
      );
    }
    const id = await routeId(context);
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
    const input = parseMeetingInput(body);
    if (!(await updateMeeting(id, input, user.role === "Sekretaris"))) {
      return NextResponse.json(
        { success: false, message: "Meeting tidak ditemukan." },
        { status: 404 },
      );
    }
    const meeting = await getMeetingById(id, user);
    return NextResponse.json({
      success: true,
      message: "Meeting berhasil diperbarui.",
      data: { meeting },
    });
  } catch (error) {
    if (error instanceof MeetingInputError) {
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
    console.error("PUT /api/meetings/[id] error:", error);
    return NextResponse.json(
      { success: false, message: "Meeting tidak dapat diperbarui." },
      { status: 500 },
    );
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) return unauthorized();
    if (!canManageMeetings(user)) {
      return NextResponse.json(
        { success: false, message: "Anda tidak memiliki akses untuk menghapus meeting." },
        { status: 403 },
      );
    }
    const id = await routeId(context);
    if (id === null) {
      return NextResponse.json(
        { success: false, message: "ID meeting tidak valid." },
        { status: 400 },
      );
    }
    if (!(await deleteMeeting(id))) {
      return NextResponse.json(
        { success: false, message: "Meeting tidak ditemukan." },
        { status: 404 },
      );
    }
    return NextResponse.json({
      success: true,
      message: "Meeting berhasil dihapus.",
    });
  } catch (error) {
    if (error instanceof MeetingDeleteError) {
      return NextResponse.json(
        { success: false, message: error.message },
        { status: 409 },
      );
    }
    console.error("DELETE /api/meetings/[id] error:", error);
    return NextResponse.json(
      { success: false, message: "Meeting tidak dapat dihapus." },
      { status: 500 },
    );
  }
}
