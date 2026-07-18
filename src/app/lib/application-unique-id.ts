import { randomUUID } from "node:crypto";

export type ApplicationKind = "member" | "partner";

export function createApplicationUniqueId(kind: ApplicationKind) {
  const date = new Date().toISOString().slice(0, 10).replaceAll("-", "");
  const suffix = randomUUID().slice(0, 8);
  return `${kind}-${date}-${suffix}`;
}

export function withApplicationUniqueId<T extends Record<string, unknown>>(payload: T, kind: ApplicationKind) {
  const uniqueId = payload.unique_id;

  if (typeof uniqueId === "string" && uniqueId.trim().length > 0) {
    return payload;
  }

  return {
    ...payload,
    unique_id: createApplicationUniqueId(kind),
  };
}
