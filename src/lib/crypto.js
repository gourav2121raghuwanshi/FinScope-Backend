import crypto from "node:crypto";

export function generateApiKey() {
  return crypto.randomBytes(18).toString("hex");
}
