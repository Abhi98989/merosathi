import { NextRequest } from "next/server";
import { created, handleApiError, ok, parsePagination } from "@/lib/http";
import { ValidationError } from "@/lib/errors";
import { requirePermission } from "@/modules/auth/guards";
import { PERMISSIONS } from "@/modules/auth/permissions";
import { deleteMedia, listMedia, uploadMediaFile } from "@/modules/media/service";

export async function GET(req: NextRequest) {
  try {
    await requirePermission(PERMISSIONS.MEDIA_UPLOAD);
    const { page, limit } = parsePagination(new URL(req.url).searchParams, 24, 60);
    const { items, total } = await listMedia(page, limit);
    return ok(items, { page, limit, total, totalPages: Math.ceil(total / limit) });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    const actor = await requirePermission(PERMISSIONS.MEDIA_UPLOAD);
    const formData = await req.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) {
      throw new ValidationError("Image file is required");
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const media = await uploadMediaFile(
      {
        buffer,
        originalName: file.name,
        mimeType: file.type,
        altTextNe: String(formData.get("altTextNe") || "") || undefined,
        altTextEn: String(formData.get("altTextEn") || "") || undefined,
      },
      actor
    );

    return created(media);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const actor = await requirePermission(PERMISSIONS.MEDIA_UPLOAD);
    const id = new URL(req.url).searchParams.get("id") || "";
    if (!id) throw new ValidationError("Media id is required");
    await deleteMedia(id, actor);
    return ok({ deleted: true });
  } catch (err) {
    return handleApiError(err);
  }
}
