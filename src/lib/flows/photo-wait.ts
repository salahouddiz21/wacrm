/** Durable debounce state stored with the active run, never in process memory. */
export const PHOTO_WAIT_MS = 120_000;
export const PHOTO_WAIT_PREFIX = "__wacrm_photo_";
export const PHOTO_WAIT_DUE_KEY = "__wacrm_photo_due";
const NODE_KEY = "__wacrm_photo_node";
const COUNT_KEY = "__wacrm_photo_count";

type Vars = Record<string, unknown>;

export function readPhotoWait(vars: Vars, nodeKey: string | null) {
  const due = vars[PHOTO_WAIT_DUE_KEY];
  const count = vars[COUNT_KEY];
  if (!nodeKey || vars[NODE_KEY] !== nodeKey || typeof due !== "string" ||
      !Number.isFinite(Date.parse(due)) || typeof count !== "number" ||
      !Number.isSafeInteger(count) || count < 1) return null;
  return { dueAt: Date.parse(due), count };
}

export function recordPhoto(vars: Vars, nodeKey: string, now: Date): Vars {
  const previous = readPhotoWait(vars, nodeKey);
  return {
    ...vars,
    [NODE_KEY]: nodeKey,
    [COUNT_KEY]: (previous?.count ?? 0) + 1,
    [PHOTO_WAIT_DUE_KEY]: new Date(Math.max(
      previous?.dueAt ?? 0, now.getTime() + PHOTO_WAIT_MS,
    )).toISOString(),
  };
}

export function clearPhotoWait(vars: Vars): Vars {
  const next = { ...vars };
  delete next[NODE_KEY];
  delete next[COUNT_KEY];
  delete next[PHOTO_WAIT_DUE_KEY];
  return next;
}
