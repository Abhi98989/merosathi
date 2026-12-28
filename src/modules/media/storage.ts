import fs from "fs/promises";
import path from "path";
import { S3Client, PutObjectCommand, DeleteObjectCommand } from "@aws-sdk/client-s3";
import { StorageProvider } from "@prisma/client";
import { getEnv } from "@/lib/env";

export interface StoredObject {
  storageProvider: StorageProvider;
  storageKey: string;
  url: string;
}

export interface MediaStorageAdapter {
  put(key: string, buffer: Buffer, mimeType: string): Promise<StoredObject>;
  delete(key: string): Promise<void>;
}

class LocalDiskStorageAdapter implements MediaStorageAdapter {
  private readonly baseDir: string;
  private readonly publicBaseUrl: string;

  constructor() {
    const env = getEnv();
    this.baseDir = path.resolve(process.cwd(), env.MEDIA_LOCAL_DIR);
    this.publicBaseUrl = env.MEDIA_PUBLIC_BASE_URL.replace(/\/$/, "");
  }

  async put(key: string, buffer: Buffer): Promise<StoredObject> {
    const safeRel = key.replace(/^\/+/, "").replace(/\.\./g, "");
    const targetPath = path.join(this.baseDir, safeRel);
    await fs.mkdir(path.dirname(targetPath), { recursive: true });
    await fs.writeFile(targetPath, buffer);
    return {
      storageProvider: StorageProvider.LOCAL,
      storageKey: safeRel,
      url: `${this.publicBaseUrl}/${safeRel}`,
    };
  }

  async delete(key: string): Promise<void> {
    const safeRel = key.replace(/^\/+/, "").replace(/\.\./g, "");
    const targetPath = path.join(this.baseDir, safeRel);
    await fs.unlink(targetPath).catch(() => {});
  }
}

class S3StorageAdapter implements MediaStorageAdapter {
  private readonly client: S3Client;
  private readonly bucket: string;
  private readonly publicBaseUrl: string;

  constructor() {
    const env = getEnv();
    if (!env.S3_BUCKET || !env.S3_ACCESS_KEY_ID || !env.S3_SECRET_ACCESS_KEY) {
      throw new Error("S3 storage is enabled but S3 credentials/bucket are missing");
    }
    this.bucket = env.S3_BUCKET;
    this.publicBaseUrl = (env.S3_PUBLIC_URL || "").replace(/\/$/, "");
    this.client = new S3Client({
      region: env.S3_REGION,
      ...(env.S3_ENDPOINT ? { endpoint: env.S3_ENDPOINT } : {}),
      credentials: {
        accessKeyId: env.S3_ACCESS_KEY_ID,
        secretAccessKey: env.S3_SECRET_ACCESS_KEY,
      },
    });
  }

  async put(key: string, buffer: Buffer, mimeType: string): Promise<StoredObject> {
    await this.client.send(
      new PutObjectCommand({
        Bucket: this.bucket,
        Key: key,
        Body: buffer,
        ContentType: mimeType,
        CacheControl: "public, max-age=31536000, immutable",
      })
    );
    return {
      storageProvider: StorageProvider.S3,
      storageKey: key,
      url: `${this.publicBaseUrl}/${key}`,
    };
  }

  async delete(key: string): Promise<void> {
    await this.client.send(
      new DeleteObjectCommand({
        Bucket: this.bucket,
        Key: key,
      })
    );
  }
}

export function getMediaStorage(): MediaStorageAdapter {
  const env = getEnv();
  return env.MEDIA_STORAGE_PROVIDER === "s3"
    ? new S3StorageAdapter()
    : new LocalDiskStorageAdapter();
}
