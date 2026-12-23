import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/meeting-auth";
import {
  FollowUpConflictError,
  FollowUpInputError,
  getFollowUpById,
  listFollowUpEvidence,
  parseFollowUpId,
  parseFollowUpInput,
  parseFollowUpStatus,
  updateFollowUp,
  updateFollowUpStatus,
} from "@/lib/follow-ups";

type RouteContext = { params: Promise<{ id: string }> };

function unauthorized() {
  return NextResponse.json(
    { success: false, message: "Silakan login untuk melanjutkan." },
    { status: 401 },
  );
}

function canManageFollowUps(role: string) {
  return role === "Admin" || role === "Sekretaris";
}

async function getId(context: RouteContext) {
  return parseFollowUpId((await context.params).id);
}

export async function GET(_request: Request, context: RouteContext) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) return unauthorized();
    const id = await getId(context);
    if (id === null) {
      return NextResponse.json(
        { success: false, message: "ID tindak lanjut tidak valid." },
        { status: 400 },
      );
    }
    const followUp = await getFollowUpById(id, user);
    if (!followUp) {
      return NextResponse.json(
        { success: false, message: "Tindak lanjut tidak ditemukan." },
        { status: 404 },
      );
    }
    return NextResponse.json({
      success: true,
      data: {
        followUp: {
          ...followUp,
          evidence: await listFollowUpEvidence(id, user),
        },
      },
    });
  } catch (error) {
    console.error("GET /api/follow-ups/[id] error:", error);
    return NextResponse.json(
      { success: false, message: "Detail tindak lanjut tidak dapat dimuat." },
      { status: 500 },
    );
  }
}

export async function PUT(request: Request, context: RouteContext) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) return unauthorized();
    if (!canManageFollowUps(user.role)) {
      return NextResponse.json(
        { success: false, message: "Anda tidak memiliki akses mengubah tindak lanjut." },
        { status: 403 },
      );
    }
    const id = await getId(context);
    if (id === null) {
      return NextResponse.json(
        { success: false, message: "ID tindak lanjut tidak valid." },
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
    const input = parseFollowUpInput(body);
    if (!(await updateFollowUp(id, input))) {
      return NextResponse.json(
        { success: false, message: "Tindak lanjut tidak ditemukan." },
        { status: 404 },
      );
    }
    const followUp = await getFollowUpById(id, user);
    return NextResponse.json({
      success: true,
      message: "Tindak lanjut berhasil diperbarui.",
      data: { followUp },
    });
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
    console.error("PUT /api/follow-ups/[id] error:", error);
    return NextResponse.json(
      { success: false, message: "Tindak lanjut tidak dapat diperbarui." },
      { status: 500 },
    );
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) return unauthorized();
    if (user.role !== "Karyawan" && user.role !== "Admin") {
      return NextResponse.json(
        { success: false, message: "Hanya PIC yang ditugaskan dapat memperbarui status tindak lanjut." },
        { status: 403 },
      );
    }
    const id = await getId(context);
    if (id === null) {
      return NextResponse.json(
        { success: false, message: "ID tindak lanjut tidak valid." },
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
    const status = parseFollowUpStatus(
      typeof body === "object" && body !== null && "status" in body
        ? body.status
        : undefined,
    );
    if (!(await updateFollowUpStatus(id, user.id, status))) {
      return NextResponse.json(
        { success: false, message: "Tindak lanjut tidak ditemukan." },
        { status: 404 },
      );
    }
    const followUp = await getFollowUpById(id, user);
    return NextResponse.json({
      success: true,
      message: "Status tindak lanjut berhasil diperbarui.",
      data: { followUp },
    });
  } catch (error) {
    if (error instanceof FollowUpInputError) {
      return NextResponse.json(
        { success: false, message: error.message },
        { status: 400 },
      );
    }
    console.error("PATCH /api/follow-ups/[id] error:", error);
    return NextResponse.json(
      { success: false, message: "Status tindak lanjut tidak dapat diperbarui." },
      { status: 500 },
    );
  }
}
