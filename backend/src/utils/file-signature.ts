import fs from "fs/promises";

export interface VerifiedFileSignature {
  mediaType: "image" | "video";
  mimeType: string;
  extension: string;
}

const MP4_BRANDS = new Set(["isom", "iso2", "mp41", "mp42", "avc1", "M4V ", "MSNV", "dash"]);
const AVIF_BRANDS = new Set(["avif", "avis", "mif1"]);

/**
 * Verifies actual file header magic bytes instead of trusting browser-supplied MIME types
 * or filename extensions.
 */
export function detectFileSignatureFromBuffer(buf: Buffer): VerifiedFileSignature | null {
  if (buf.length < 12) return null;

  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return { mediaType: "image", mimeType: "image/jpeg", extension: ".jpg" };
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return { mediaType: "image", mimeType: "image/png", extension: ".png" };
  }

  // WebP: RIFF....WEBP
  if (
    buf.subarray(0, 4).toString("ascii") === "RIFF" &&
    buf.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return { mediaType: "image", mimeType: "image/webp", extension: ".webp" };
  }

  // ISO BMFF (AVIF / MP4): bytes 4..8 == 'ftyp'
  if (buf.subarray(4, 8).toString("ascii") === "ftyp") {
    const brand = buf.subarray(8, 12).toString("ascii");
    if (AVIF_BRANDS.has(brand)) {
      return { mediaType: "image", mimeType: "image/avif", extension: ".avif" };
    }
    if (MP4_BRANDS.has(brand)) {
      return { mediaType: "video", mimeType: "video/mp4", extension: ".mp4" };
    }
  }

  // WebM / Matroska EBML header: 1A 45 DF A3
  if (buf[0] === 0x1a && buf[1] === 0x45 && buf[2] === 0xdf && buf[3] === 0xa3) {
    return { mediaType: "video", mimeType: "video/webm", extension: ".webm" };
  }

  return null;
}

export async function verifyUploadedFileSignature(
  filePath: string
): Promise<VerifiedFileSignature | null> {
  const handle = await fs.open(filePath, "r");
  try {
    const buf = Buffer.alloc(32);
    const { bytesRead } = await handle.read(buf, 0, 32, 0);
    return detectFileSignatureFromBuffer(buf.subarray(0, bytesRead));
  } finally {
    await handle.close();
  }
}
