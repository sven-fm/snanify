import type { KeptName } from "@/lib/local";

/* ---------------------------------------------------------------------------
   The files the browser keeps: the day's sheets, their thumbnails and the
   portrait, under the app's own kept names, as Blobs in IndexedDB (database
   "snanify", version 1, one store "files").

   A browser that opens no database (Firefox private mode, a refused quota, a
   page with no window) keeps the files in a Map for the visit, so the snan
   still ends on its sheet and the share still carries it (Review Focus 2).
   Every call resolves; none throws.
   --------------------------------------------------------------------------- */

const DB = "snanify";
const STORE = "files";

let factory: IDBFactory | null | undefined;
let opening: Promise<IDBDatabase | null> | null = null;
let mode: "indexeddb" | "memory" = "indexeddb";
const memory = new Map<KeptName, Blob>();
const urls = new Map<KeptName, string>();

/** Point the module at another IndexedDB, or none, for tests. */
export function setIndexedDB(f: IDBFactory | null): void {
  factory = f;
  opening = null;
  mode = "indexeddb";
}

function idb(): IDBFactory | null {
  if (factory !== undefined) return factory;
  try {
    return typeof indexedDB === "undefined" ? null : indexedDB;
  } catch {
    return null;
  }
}

function open(): Promise<IDBDatabase | null> {
  opening ??= new Promise<IDBDatabase | null>((resolve) => {
    const f = idb();
    if (!f) return resolve(null);
    try {
      const req = f.open(DB, 1);
      req.onupgradeneeded = () => {
        if (!req.result.objectStoreNames.contains(STORE)) req.result.createObjectStore(STORE);
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
      req.onblocked = () => resolve(null);
    } catch {
      resolve(null);
    }
  }).then((db) => {
    if (!db) mode = "memory";
    return db;
  });
  return opening;
}

function run<T>(db: IDBDatabase, how: IDBTransactionMode, act: (s: IDBObjectStore) => IDBRequest): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const tx = db.transaction(STORE, how);
    const req = act(tx.objectStore(STORE));
    tx.oncomplete = () => resolve(req.result as T);
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  });
}

/** Where the files go in this browser: the database, or memory for the visit. */
export function filesMode(): "indexeddb" | "memory" {
  return mode;
}

/** Keep a file under its name; true once it is kept somewhere. */
export async function putFile(name: KeptName, blob: Blob): Promise<boolean> {
  forget(name);
  const db = await open();
  if (db) {
    try {
      await run(db, "readwrite", (s) => s.put(blob, name));
      memory.delete(name);
      return true;
    } catch {
      mode = "memory";
    }
  }
  memory.set(name, blob);
  return true;
}

/** The kept file, or null when this browser holds none under the name. */
export async function getFile(name: KeptName): Promise<Blob | null> {
  const held = memory.get(name);
  if (held) return held;
  const db = await open();
  if (!db) return null;
  try {
    const value = await run<unknown>(db, "readonly", (s) => s.get(name));
    return value instanceof Blob ? value : null;
  } catch {
    return null;
  }
}

/** Let a file go, and its object URL with it. */
export async function dropFile(name: KeptName): Promise<void> {
  memory.delete(name);
  forget(name);
  const db = await open();
  if (!db) return;
  try {
    await run(db, "readwrite", (s) => s.delete(name));
  } catch {
    /* nothing kept, nothing to let go */
  }
}

/** Revoke the name's object URL, so the next ask makes one for the file now kept. */
function forget(name: KeptName) {
  const url = urls.get(name);
  if (!url) return;
  urls.delete(name);
  try {
    URL.revokeObjectURL(url);
  } catch {
    /* a URL from another realm */
  }
}

/**
 * An object URL for the kept file, the same one until the file is replaced
 * or dropped, when it is revoked.
 */
export async function fileUrl(name: KeptName | null): Promise<string | null> {
  if (!name) return null;
  const cached = urls.get(name);
  if (cached) return cached;
  const blob = await getFile(name);
  if (!blob) return null;
  // Another call may have made one while this one read the file.
  const raced = urls.get(name);
  if (raced) return raced;
  try {
    const url = URL.createObjectURL(blob);
    urls.set(name, url);
    return url;
  } catch {
    return null;
  }
}
