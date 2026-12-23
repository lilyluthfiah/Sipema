import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/meeting-auth";
import {
  getFollowUpEvidence,
  parseFollowUpId,
} from "@/lib/follow-ups";

type RouteContext = {
  params: Promise<{ id: string; evidenceId: string }>;
};

export async function GET(_request: Request, context: RouteContext) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json(
        { success: false, message: "Silakan login untuk melanjutkan." },
        { status: 401 },
      );
    }
    const { id: rawFollowUpId, evidenceId: rawEvidenceId } =
      await context.params;
    const followUpId = parseFollowUpId(rawFollowUpId);
    const evidenceId = parseFollowUpId(rawEvidenceId);
    if (followUpId === null || evidenceId === null) {
      return NextResponse.json(
        { success: false, message: "ID bukti tidak valid." },
        { status: 400 },
      );
    }
    const evidence = await getFollowUpEvidence(followUpId, evidenceId, user);
    if (!evidence || !evidence.content) {
      return NextResponse.json(
        { success: false, message: "Bukti tidak ditemukan." },
        { status: 404 },
      );
    }
    const fallbackName = evidence.fileName.replace(/[^\x20-\x7e]|["\\;]/g, "_");
    return new NextResponse(new Uint8Array(evidence.content), {
      headers: {
        "Content-Type": evidence.mimeType,
        "Content-Length": String(evidence.fileSize),
        "Content-Disposition": `attachment; filename="${fallbackName}"; filename*=UTF-8''${encodeURIComponent(evidence.fileName)}`,
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    console.error("GET /api/follow-ups/[id]/evidence/[evidenceId] error:", error);
    return NextResponse.json(
      { success: false, message: "Bukti tidak dapat diunduh." },
      { status: 500 },
    );
  }
}
