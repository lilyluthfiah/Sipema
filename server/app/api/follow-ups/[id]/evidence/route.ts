import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/meeting-auth";
import {
  createFollowUpEvidence,
  FollowUpInputError,
  listFollowUpEvidence,
  parseFollowUpId,
} from "@/lib/follow-ups";
import {
  EvidenceInputError,
  MAX_EVIDENCE_BYTES,
  validateEvidenceUpload,
} from "@/lib/follow-up-evidence";

type RouteContext = { params: Promise<{ id: string }> };

async function routeId(context: RouteContext) {
  return parseFollowUpId((await context.params).id);
}

export async function GET(_request: Request, context: RouteContext) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json(
        { success: false, message: "Silakan login untuk melanjutkan." },
        { status: 401 },
      );
    }
    const id = await routeId(context);
    if (id === null) {
      return NextResponse.json(
        { success: false, message: "ID tindak lanjut tidak valid." },
        { status: 400 },
      );
    }
    return NextResponse.json({
      success: true,
      data: { evidence: await listFollowUpEvidence(id, user) },
    });
  } catch (error) {
    console.error("GET /api/follow-ups/[id]/evidence error:", error);
    return NextResponse.json(
      { success: false, message: "Bukti tindak lanjut tidak dapat dimuat." },
      { status: 500 },
    );
  }
}

export async function POST(request: Request, context: RouteContext) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json(
        { success: false, message: "Silakan login untuk melanjutkan." },
        { status: 401 },
      );
    }
    const id = await routeId(context);
    if (id === null) {
      return NextResponse.json(
        { success: false, message: "ID tindak lanjut tidak valid." },
        { status: 400 },
      );
    }
    if (user.role !== "Karyawan" && user.role !== "Admin") {
      return NextResponse.json(
        { success: false, message: "Hanya PIC yang dapat mengunggah bukti." },
        { status: 403 },
      );
    }
    const requestSize = Number(request.headers.get("content-length"));
    if (
      Number.isFinite(requestSize) &&
      requestSize > MAX_EVIDENCE_BYTES + 64 * 1024
    ) {
      return NextResponse.json(
        { success: false, message: "Ukuran upload melebihi batas 10 MB." },
        { status: 413 },
      );
    }

    let form: FormData;
    try {
      form = await request.formData();
    } catch {
      return NextResponse.json(
        { success: false, message: "Form upload tidak valid." },
        { status: 400 },
      );
    }
    const file = form.get("file");
    if (!file || typeof file === "string") {
      return NextResponse.json(
        { success: false, message: "Pilih satu file bukti terlebih dahulu." },
        { status: 400 },
      );
    }
    if (file.size > MAX_EVIDENCE_BYTES) {
      return NextResponse.json(
        { success: false, message: "Ukuran file bukti maksimal 10 MB." },
        { status: 413 },
      );
    }

    const content = Buffer.from(await file.arrayBuffer());
    const validated = validateEvidenceUpload(file.name, file.type, content);
    const evidenceId = await createFollowUpEvidence(
      id,
      user,
      validated.fileName,
      validated.mimeType,
      content,
    );
    if (evidenceId === null) {
      return NextResponse.json(
        { success: false, message: "Hanya PIC yang ditugaskan dapat mengunggah bukti." },
        { status: 404 },
      );
    }
    const evidence = await listFollowUpEvidence(id, user);
    return NextResponse.json(
      {
        success: true,
        message: "Bukti penyelesaian berhasil diunggah.",
        data: { evidence: evidence.find((item) => item.id === evidenceId) },
      },
      { status: 201 },
    );
  } catch (error) {
    if (error instanceof EvidenceInputError || error instanceof FollowUpInputError) {
      return NextResponse.json(
        { success: false, message: error.message },
        { status: 400 },
      );
    }
    console.error("POST /api/follow-ups/[id]/evidence error:", error);
    return NextResponse.json(
      { success: false, message: "Bukti penyelesaian tidak dapat disimpan." },
      { status: 500 },
    );
  }
}
