import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import {
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import type { AssetKind } from "./types";

const LOCAL_UPLOAD_ROOT = path.join(process.cwd(), ".data", "uploads");

export const ALLOWED_IMAGE_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/jpg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB

export function isS3Configured(): boolean {
  return Boolean(
    process.env.S3_BUCKET?.trim() &&
      process.env.S3_ACCESS_KEY_ID?.trim() &&
      process.env.S3_SECRET_ACCESS_KEY?.trim()
  );
}

export function getStorageDriver(): "s3" | "local" {
  return isS3Configured() ? "s3" : "local";
}

let cachedS3Client: S3Client | null = null;

function getS3Client(): S3Client {
  if (!cachedS3Client) {
    const endpoint = process.env.S3_ENDPOINT?.trim();
    cachedS3Client = new S3Client({
      region: process.env.S3_REGION?.trim() || "auto",
      endpoint: endpoint || undefined,
      credentials: {
        accessKeyId: process.env.S3_ACCESS_KEY_ID!.trim(),
        secretAccessKey: process.env.S3_SECRET_ACCESS_KEY!.trim(),
      },
      // Cloudflare R2 and most S3-compatible stores work reliably with path-style
      forcePathStyle: Boolean(endpoint && !endpoint.includes("amazonaws.com")),
    });
  }
  return cachedS3Client;
}

export function generateObjectKey(kind: AssetKind, contentType: string): string {
  const ext = ALLOWED_IMAGE_TYPES[contentType] ?? "bin";
  const now = new Date();
  const ym = `${now.getUTCFullYear()}/${String(now.getUTCMonth() + 1).padStart(2, "0")}`;
  const folder =
    kind === "custom_photo"
      ? "custom-photos"
      : kind === "model_thumbnail"
        ? "models"
        : kind === "payment_proof"
          ? "payments"
          : "previews";
  return `${folder}/${ym}/${crypto.randomUUID()}.${ext}`;
}

export function sanitizeObjectKey(rawKey: string): string {
  const normalized = path.posix.normalize(rawKey.replace(/\\/g, "/")).replace(/^\/+/, "");
  if (
    !normalized ||
    normalized.includes("..") ||
    normalized.startsWith("/") ||
    !/^[a-zA-Z0-9/_\-.]+$/.test(normalized)
  ) {
    throw new Error("Object key tidak valid.");
  }
  return normalized;
}

export function resolvePublicFileUrl(objectKey: string | null | undefined): string | null {
  if (!objectKey) return null;
  if (objectKey.startsWith("http://") || objectKey.startsWith("https://")) {
    return objectKey;
  }
  const safeKey = sanitizeObjectKey(objectKey);
  const publicBase = process.env.S3_PUBLIC_BASE_URL?.trim();
  if (isS3Configured() && publicBase) {
    return `${publicBase.replace(/\/+$/, "")}/${safeKey}`;
  }
  return `/api/files/${safeKey}`;
}

export async function putObjectBuffer(params: {
  key: string;
  buffer: Buffer;
  contentType: string;
}): Promise<{ driver: "s3" | "local"; key: string; url: string }> {
  const safeKey = sanitizeObjectKey(params.key);

  if (isS3Configured()) {
    const client = getS3Client();
    await client.send(
      new PutObjectCommand({
        Bucket: process.env.S3_BUCKET!.trim(),
        Key: safeKey,
        Body: params.buffer,
        ContentType: params.contentType,
        CacheControl: "public, max-age=31536000, immutable",
      })
    );
    return {
      driver: "s3",
      key: safeKey,
      url: resolvePublicFileUrl(safeKey)!,
    };
  }

  // Local fallback for development (saved outside public/ and streamed via /api/files)
  const fullPath = path.resolve(LOCAL_UPLOAD_ROOT, safeKey);
  const rootResolved = path.resolve(LOCAL_UPLOAD_ROOT);
  if (!fullPath.startsWith(rootResolved + path.sep)) {
    throw new Error("Path upload tidak diizinkan.");
  }
  await fs.mkdir(path.dirname(fullPath), { recursive: true });
  await fs.writeFile(fullPath, params.buffer);

  return {
    driver: "local",
    key: safeKey,
    url: `/api/files/${safeKey}`,
  };
}

export async function createPresignedUploadUrl(params: {
  key: string;
  contentType: string;
}): Promise<{ uploadUrl: string; driver: "s3" | "local"; publicUrl: string }> {
  const safeKey = sanitizeObjectKey(params.key);

  if (isS3Configured()) {
    const client = getS3Client();
    const command = new PutObjectCommand({
      Bucket: process.env.S3_BUCKET!.trim(),
      Key: safeKey,
      ContentType: params.contentType,
    });
    const uploadUrl = await getSignedUrl(client, command, { expiresIn: 300 });
    return {
      uploadUrl,
      driver: "s3",
      publicUrl: resolvePublicFileUrl(safeKey)!,
    };
  }

  return {
    uploadUrl: "/api/uploads",
    driver: "local",
    publicUrl: `/api/files/${safeKey}`,
  };
}

export async function getObjectStream(
  rawKey: string
): Promise<{ body: Buffer; contentType: string } | null> {
  const safeKey = sanitizeObjectKey(rawKey);

  if (isS3Configured()) {
    try {
      const client = getS3Client();
      const response = await client.send(
        new GetObjectCommand({
          Bucket: process.env.S3_BUCKET!.trim(),
          Key: safeKey,
        })
      );
      if (!response.Body) return null;
      const bytes = await response.Body.transformToByteArray();
      return {
        body: Buffer.from(bytes),
        contentType: response.ContentType || guessContentType(safeKey),
      };
    } catch {
      return null;
    }
  }

  const fullPath = path.resolve(LOCAL_UPLOAD_ROOT, safeKey);
  const rootResolved = path.resolve(LOCAL_UPLOAD_ROOT);
  if (!fullPath.startsWith(rootResolved + path.sep)) {
    return null;
  }

  try {
    const body = await fs.readFile(fullPath);
    return {
      body,
      contentType: guessContentType(safeKey),
    };
  } catch {
    return null;
  }
}

function guessContentType(key: string): string {
  const ext = path.extname(key).toLowerCase();
  if (ext === ".png") return "image/png";
  if (ext === ".webp") return "image/webp";
  if (ext === ".jpg" || ext === ".jpeg") return "image/jpeg";
  if (ext === ".glb") return "model/gltf-binary";
  if (ext === ".stl") return "model/stl";
  return "application/octet-stream";
}
