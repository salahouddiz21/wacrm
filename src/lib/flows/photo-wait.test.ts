import { describe, it, expect } from "vitest";
import { clearPhotoWait, readPhotoWait, recordPhoto, PHOTO_WAIT_MS } from "./photo-wait";

describe("photo collection quiet period", () => {
  const start = new Date("2026-12-22T12:00:00.000Z");
  it("starts only when the first photo is recorded", () => {
    expect(readPhotoWait({}, "photos")).toBeNull();
    expect(readPhotoWait(recordPhoto({}, "photos", start), "photos"))
      .toEqual({ count: 1, dueAt: start.getTime() + PHOTO_WAIT_MS });
  });
  it("resets the full two-minute delay on every later photo", () => {
    const first = recordPhoto({}, "photos", start);
    const later = new Date(start.getTime() + 90_000);
    const second = recordPhoto(first, "photos", later);
    expect(readPhotoWait(second, "photos"))
      .toEqual({ count: 2, dueAt: later.getTime() + PHOTO_WAIT_MS });
    expect(readPhotoWait(first, "photos")?.count).toBe(1);
  });
  it("never shortens a newer deadline and isolates nodes", () => {
    const later = new Date(start.getTime() + 1000);
    const vars = recordPhoto(recordPhoto({}, "a", later), "a", start);
    expect(readPhotoWait(vars, "a")?.dueAt).toBe(later.getTime() + PHOTO_WAIT_MS);
    expect(readPhotoWait(vars, "b")).toBeNull();
  });
  it("clears only the internal state, preventing repeat wake-ups", () => {
    const vars = clearPhotoWait(recordPhoto({ name: "Sam" }, "photos", start));
    expect(vars).toEqual({ name: "Sam" });
    expect(readPhotoWait(vars, "photos")).toBeNull();
  });
});
