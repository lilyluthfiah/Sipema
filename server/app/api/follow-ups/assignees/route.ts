import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/meeting-auth";
import { listFollowUpAssignees } from "@/lib/follow-ups";

export async function GET() {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json(
        { success: false, message: "Silakan login untuk melanjutkan." },
        { status: 401 },
      );
    }
    if (user.role !== "Admin" && user.role !== "Sekretaris") {
      return NextResponse.json(
        { success: false, message: "Anda tidak memiliki akses memilih PIC." },
        { status: 403 },
      );
    }
    return NextResponse.json({
      success: true,
      data: { assignees: await listFollowUpAssignees() },
    });
  } catch (error) {
    console.error("GET /api/follow-ups/assignees error:", error);
    return NextResponse.json(
      { success: false, message: "Daftar PIC tidak dapat dimuat." },
      { status: 500 },
    );
  }
}
