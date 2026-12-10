import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/meeting-auth";
import { getMeetingById, parseMeetingId } from "@/lib/meetings";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: RouteContext) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json(
        { success: false, message: "Silakan login untuk melanjutkan." },
        { status: 401 },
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
    const meeting = await getMeetingById(id, user);
    if (!meeting) {
      return NextResponse.json(
        { success: false, message: "Meeting tidak ditemukan." },
        { status: 404 },
      );
    }
    return NextResponse.json({
      success: true,
      data: { participants: meeting.participants },
    });
  } catch (error) {
    console.error("GET /api/meetings/[id]/participants error:", error);
    return NextResponse.json(
      { success: false, message: "Peserta meeting tidak dapat dimuat." },
      { status: 500 },
    );
  }
}
