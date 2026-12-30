import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/meeting-auth";
import { parseMeetingId } from "@/lib/meetings";

type RouteContext = { params: Promise<{ id: string }> };

export async function POST(_request: Request, context: RouteContext) {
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
        { success: false, message: "Hanya Sekretaris yang dapat mengelola meeting." },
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

    return NextResponse.json(
      {
        success: false,
        message:
          "Status dibatalkan tidak lagi digunakan. Hapus meeting terjadwal jika meeting memenuhi ketentuan penghapusan.",
        meetingId: id,
      },
      { status: 409 },
    );
  } catch (error) {
    console.error("POST /api/meetings/[id]/cancel error:", error);
    return NextResponse.json(
      { success: false, message: "Permintaan tidak dapat diproses." },
      { status: 500 },
    );
  }
}
