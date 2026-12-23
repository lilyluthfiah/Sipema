import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/meeting-auth";
import {
  createFollowUpFromMinuteDecision,
  FollowUpConflictError,
  FollowUpInputError,
  parseFollowUpFromDecisionInput,
} from "@/lib/follow-ups";

export async function POST(request: Request) {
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
        { success: false, message: "Hanya Sekretaris yang dapat membuat tindak lanjut dari keputusan." },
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
    const input = parseFollowUpFromDecisionInput(body);
    const id = await createFollowUpFromMinuteDecision(input, user.id);
    return NextResponse.json(
      {
        success: true,
        message: "Tindak lanjut berhasil dibuat dari keputusan notulen.",
        data: { id },
      },
      { status: 201 },
    );
  } catch (error) {
    if (error instanceof FollowUpInputError) {
      return NextResponse.json(
        { success: false, message: error.message },
        { status: 400 },
      );
    }
    if (error instanceof FollowUpConflictError) {
      return NextResponse.json(
        { success: false, message: error.message },
        { status: 409 },
      );
    }
    console.error("POST /api/follow-ups/from-minute-decision error:", error);
    return NextResponse.json(
      { success: false, message: "Tindak lanjut tidak dapat dibuat." },
      { status: 500 },
    );
  }
}
