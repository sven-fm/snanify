import { afterEach, describe, expect, it, vi } from "vitest";

/* The sheets and the portrait in IndexedDB, and the memory map when the
   browser opens none (Review Focus 2: Firefox private mode). */

afterEach(() => vi.resetModules());

describe("files without IndexedDB", () => {
  it("keeps a file in memory for the visit", async () => {
    const files = await import("@/lib/web/files");
    files.setIndexedDB(null);
    const blob = new Blob(["png"], { type: "image/png" });
    await expect(files.putFile("patras/2026-12-14.png", blob)).resolves.toBe(true);
    await expect(files.getFile("patras/2026-12-14.png")).resolves.toBe(blob);
    expect(files.filesMode()).toBe("memory");
    await files.dropFile("patras/2026-12-14.png");
    await expect(files.getFile("patras/2026-12-14.png")).resolves.toBeNull();
  });

  it("falls back to memory when opening throws", async () => {
    const files = await import("@/lib/web/files");
    const broken = {
      open() {
        throw new Error("InvalidStateError");
      },
    } as unknown as IDBFactory;
    files.setIndexedDB(broken);
    const blob = new Blob(["x"]);
    await expect(files.putFile("portrait-1.jpg", blob)).resolves.toBe(true);
    await expect(files.getFile("portrait-1.jpg")).resolves.toBe(blob);
    expect(files.filesMode()).toBe("memory");
  });

  it("gives no url for no name", async () => {
    const files = await import("@/lib/web/files");
    files.setIndexedDB(null);
    await expect(files.fileUrl(null)).resolves.toBeNull();
    await expect(files.fileUrl("patras/2026-01-01.png")).resolves.toBeNull();
  });
});
