import { createCipheriv, createDecipheriv, randomBytes } from "crypto";

const key = () => {
  const hex = process.env.FIELD_ENCRYPTION_KEY ?? "";
  if (hex.length !== 64) throw new Error("FIELD_ENCRYPTION_KEY must be 64 hex chars");
  return Buffer.from(hex, "hex");
};

export function encryptField(plain: string): string {
  const iv = randomBytes(12);
  const c = createCipheriv("aes-256-gcm", key(), iv);
  const enc = Buffer.concat([c.update(plain, "utf8"), c.final()]);
  return [iv, c.getAuthTag(), enc].map((b) => b.toString("base64")).join(".");
}

export function decryptField(blob: string): string {
  const [iv, tag, enc] = blob.split(".").map((p) => Buffer.from(p, "base64"));
  const d = createDecipheriv("aes-256-gcm", key(), iv);
  d.setAuthTag(tag);
  return Buffer.concat([d.update(enc), d.final()]).toString("utf8");
}
