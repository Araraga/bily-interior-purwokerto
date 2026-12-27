import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

export const ALLOWED_IMAGE_EXTS = new Set([".jpg", ".jpeg", ".png", ".webp"]);
export const ALLOWED_MODEL_EXTS = new Set([
  ".stl",
  ".step",
  ".stp",
  ".obj",
  ".glb",
  ".gltf",
]);

export const MAX_IMAGE_SIZE = 10 * 1024 * 1024; // 10 MB
export const MAX_MODEL_SIZE = 50 * 1024 * 1024; // 50 MB

export function getUploadRoot(): string {
  return path.join(process.cwd(), "storage", "uploads");
}

export function sanitizeSlug(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function generateOrderCode(): string {
  const year = new Date().getFullYear();
  const rand = crypto.randomBytes(2).toString("hex").toUpperCase();
  return `BLY-${year}-${rand}`;
}

export async function saveUploadedFile(
  file: File,
  kind: "images" | "models"
): Promise<{
  url: string;
  fileName: string;
  ext: string;
  size: number;
}> {
  const originalName = file.name || "file";
  const ext = path.extname(originalName).toLowerCase();

  if (kind === "images") {
    if (!ALLOWED_IMAGE_EXTS.has(ext)) {
      throw new Error(
        "Format gambar tidak didukung. Gunakan JPG, PNG, atau WEBP."
      );
    }
    if (file.size > MAX_IMAGE_SIZE) {
      throw new Error("Ukuran gambar maksimal 10 MB.");
    }
  } else {
    if (!ALLOWED_MODEL_EXTS.has(ext)) {
      throw new Error(
        "Format file 3D tidak didukung. Gunakan STL, STEP (.step/.stp), OBJ, GLB, atau GLTF."
      );
    }
    if (file.size > MAX_MODEL_SIZE) {
      throw new Error("Ukuran file 3D maksimal 50 MB.");
    }
  }

  const baseName = path
    .basename(originalName, ext)
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40) || "file";

  const uniqueName = `${baseName}-${crypto.randomBytes(6).toString("hex")}${ext}`;
  const targetDir = path.join(getUploadRoot(), kind);
  fs.mkdirSync(targetDir, { recursive: true });

  const buffer = Buffer.from(await file.arrayBuffer());
  const fullPath = path.join(targetDir, uniqueName);
  fs.writeFileSync(fullPath, buffer);

  return {
    url: `/api/uploads/${kind}/${uniqueName}`,
    fileName: originalName,
    ext: ext.replace(".", ""),
    size: buffer.length,
  };
}
