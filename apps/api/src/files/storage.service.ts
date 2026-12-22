import { GetObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";

@Injectable()
export class StorageService {
  private readonly s3: S3Client | null;
  private readonly bucket: string | null;
  private readonly localDir: string;

  constructor(config: ConfigService) {
    this.bucket = config.get<string>("S3_BUCKET")?.trim() || null;
    this.localDir = config.get<string>("FILE_STORAGE_DIR")?.trim() || ".storage";
    if (this.bucket) {
      const endpoint = config.get<string>("S3_ENDPOINT")?.trim();
      this.s3 = new S3Client({
        region: config.get<string>("S3_REGION")?.trim() || "ap-south-1",
        endpoint: endpoint || undefined,
        forcePathStyle: Boolean(endpoint),
        credentials: {
          accessKeyId: config.getOrThrow<string>("S3_ACCESS_KEY"),
          secretAccessKey: config.getOrThrow<string>("S3_SECRET_KEY"),
        },
      });
    } else {
      this.s3 = null;
    }
  }

  async put(key: string, body: Buffer, mime: string): Promise<void> {
    if (this.s3 && this.bucket) {
      await this.s3.send(
        new PutObjectCommand({
          Bucket: this.bucket,
          Key: key,
          Body: body,
          ContentType: mime,
        }),
      );
      return;
    }
    const path = join(process.cwd(), this.localDir, key);
    await mkdir(dirname(path), { recursive: true });
    await writeFile(path, body);
  }

  async get(key: string): Promise<Buffer> {
    if (this.s3 && this.bucket) {
      const result = await this.s3.send(new GetObjectCommand({ Bucket: this.bucket, Key: key }));
      const bytes = await result.Body?.transformToByteArray();
      if (!bytes) {
        throw new Error("Stored file is empty.");
      }
      return Buffer.from(bytes);
    }
    return readFile(join(process.cwd(), this.localDir, key));
  }
}
