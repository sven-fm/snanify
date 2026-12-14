/* A documents folder in memory for the suites that keep files: the set holds
   the uris that exist. Use it as the expo-file-system mock:

     jest.mock("expo-file-system", () => require("~/test/files").fakeFileSystem());

   and clear `files` between tests. */

export const DOCS = "file:///docs/";
export const CACHE = "file:///cache/";

export const files = new Set<string>();

type Part = string | { uri: string };

function join(parts: Part[]): string {
  return parts
    .map((p) => (typeof p === "string" ? p : p.uri))
    .reduce((a, b) => `${a.replace(/\/$/, "")}/${b.replace(/^\//, "")}`);
}

export function fakeFileSystem() {
  class File {
    uri: string;
    constructor(...parts: Part[]) {
      this.uri = join(parts);
    }
    get exists(): boolean {
      return files.has(this.uri);
    }
    create(): void {
      files.add(this.uri);
    }
    delete(): void {
      files.delete(this.uri);
    }
    write(): Promise<void> {
      files.add(this.uri);
      return Promise.resolve();
    }
    get name(): string {
      return this.uri.slice(this.uri.lastIndexOf("/") + 1);
    }
    copy(to: File): void {
      files.add(to.uri);
    }
    move(to: File): void {
      files.delete(this.uri);
      files.add(to.uri);
    }
    base64(): Promise<string> {
      return Promise.resolve("/9j/AAAA");
    }
    static downloadFileAsync = jest.fn(async (_url: string, to: File) => {
      files.add(to.uri);
      return to;
    });
  }
  class Directory {
    uri: string;
    constructor(...parts: Part[]) {
      this.uri = join(parts);
    }
    create(): void {}
  }
  return { File, Directory, Paths: { document: { uri: DOCS }, cache: { uri: CACHE } } };
}
