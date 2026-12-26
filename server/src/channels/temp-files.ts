// 渠道通用的短期签名文件托管：给需要公网地址拉取媒体的平台使用，不按平台名分支。
// 每个地址绑定单条线路与单个文件、10 分钟过期、最多保留 20 个，不提供目录或列表能力。
import { createHmac, randomBytes } from "node:crypto";
import { equalText } from "./meta.ts";
import type { ChannelFile } from "./types.ts";

const TEMP_FILE_TTL_MS = 10 * 60_000;
const TEMP_FILE_MAX_ITEMS = 20;

interface StoredFile {
  lineId: string;
  file: ChannelFile;
  expiresAt: number;
}

export class TempFileStore {
  private readonly key = randomBytes(32);
  private readonly entries = new Map<string, StoredFile>();

  constructor(private readonly now: () => number = Date.now) {}

  private sign(lineId: string, id: string, expiresAt: number): string {
    return createHmac("sha256", this.key).update(`${lineId}:${id}:${expiresAt}`).digest("base64url");
  }

  private prune(): void {
    const current = this.now();
    for (const [id, entry] of this.entries) {
      if (current >= entry.expiresAt) this.entries.delete(id);
    }
  }

  put(lineId: string, file: ChannelFile): string {
    this.prune();
    while (this.entries.size >= TEMP_FILE_MAX_ITEMS) {
      const oldest = this.entries.keys().next().value;
      if (oldest === undefined) break;
      this.entries.delete(oldest);
    }
    const id = randomBytes(16).toString("hex");
    const expiresAt = this.now() + TEMP_FILE_TTL_MS;
    this.entries.set(id, { lineId, file, expiresAt });
    return `${id}.${expiresAt}.${this.sign(lineId, id, expiresAt)}`;
  }

  get(lineId: string, token: string): ChannelFile | undefined {
    const parts = token.split(".");
    if (parts.length !== 3) return undefined;
    const [id, expRaw, sig] = parts as [string, string, string];
    if (!/^[0-9a-f]{32}$/.test(id) || !/^\d+$/.test(expRaw) || !/^[A-Za-z0-9_-]+$/.test(sig)) {
      return undefined;
    }
    const expiresAt = Number(expRaw);
    if (!Number.isSafeInteger(expiresAt)) return undefined;
    if (!equalText(this.sign(lineId, id, expiresAt), sig)) return undefined;
    const current = this.now();
    if (current >= expiresAt) {
      this.entries.delete(id);
      return undefined;
    }
    const entry = this.entries.get(id);
    if (!entry || entry.lineId !== lineId || entry.expiresAt !== expiresAt || current >= entry.expiresAt) {
      return undefined;
    }
    return entry.file;
  }

  clearLine(lineId: string): void {
    for (const [id, entry] of this.entries) {
      if (entry.lineId === lineId) this.entries.delete(id);
    }
  }

  clear(): void {
    this.entries.clear();
  }
}
