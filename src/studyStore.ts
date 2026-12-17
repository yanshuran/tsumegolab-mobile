import { Capacitor } from "@capacitor/core";
import type { Board } from "../shared/game";

export type Study = { board: Board; line: string[]; id: number };
const scope = localStorage.studyScope || "legacy";
const key = "arena-study-v1" + (scope === "legacy" ? "" : "-" + scope);
async function openNative() {
  const { SQLiteConnection, CapacitorSQLite } =
    await import("@capacitor-community/sqlite");
  const conn = new SQLiteConnection(CapacitorSQLite);
  const db = await conn.createConnection(
    scope === "legacy" ? "study" : "study" + scope.replace(/[^a-z0-9]/gi, ""),
    false,
    "no-encryption",
    1,
    false,
  );
  await db.open();
  await db.execute(
    "CREATE TABLE IF NOT EXISTS notebook (id INTEGER PRIMARY KEY, lesson TEXT NOT NULL, saved INTEGER NOT NULL);",
  );
  return db;
}
let instance: ReturnType<typeof openNative> | undefined;
const native = () => (instance ??= openNative());
export async function readBook(): Promise<Study[]> {
  if (!Capacitor.isNativePlatform())
    return JSON.parse(localStorage.getItem(key) || "[]");
  const db = await native();
  const rows = await db.query(
    "SELECT lesson FROM notebook ORDER BY saved DESC LIMIT 100",
  );
  return (rows.values || []).map((row) => JSON.parse(row.lesson));
}
export async function saveStudy(q: Study) {
  if (!Capacitor.isNativePlatform()) {
    const rows = await readBook();
    localStorage.setItem(
      key,
      JSON.stringify(
        [q, ...rows.filter((row) => row.id !== q.id)].slice(0, 100),
      ),
    );
    return;
  }
  const db = await native();
  await db.run(
    "INSERT OR REPLACE INTO notebook(id,lesson,saved) VALUES(?,?,?)",
    [q.id, JSON.stringify(q), Date.now()],
  );
  await db.execute(
    "DELETE FROM notebook WHERE id NOT IN (SELECT id FROM notebook ORDER BY saved DESC LIMIT 100);",
  );
}
