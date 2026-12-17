"""Populate only Wrangler's local SQLite emulator with an immutable snapshot."""
import json, os, sqlite3, subprocess, sys
from pathlib import Path

root = Path(__file__).resolve().parents[1]
os.chdir(root)
source = Path(sys.argv[1]) if len(sys.argv)>1 else root.parent / "tsumego-factory/data/tsumego.db"
if not source.is_file():
    sys.exit("Provide the path to the factory SQLite file")
exe = root / "node_modules/.bin" / ("wrangler.cmd" if os.name=="nt" else "wrangler")
subprocess.run([str(exe),"d1","execute","arena-local","--local","--file","schema.sql"],check=True)
def connect():
    for file in Path(".wrangler/state/v3/d1").rglob("*.sqlite"):
        con=sqlite3.connect(file)
        if con.execute("select 1 from sqlite_master where name='puzzles'").fetchone():
            return con
        con.close()
    raise RuntimeError("Cannot locate local D1 emulator")
db=connect()
src=sqlite3.connect(source.resolve().as_uri()+"?mode=ro",uri=True)
def records():
    for i,h,r,c,b,w,box,t in src.execute("""select id,canonical_hash,collected_rank,category,
        init_black,init_white,crop_box,answer_tree from problems
        where board_size=19 and first_player='B' and review_status='published'"""):
        n=int(r[:-1])
        rank=15-n if r.endswith("k") else 14+n
        if not 0<=rank<=21 or not any(x["status"]=="ok" for x in json.loads(t)["children"]):
            continue
        yield i,h,rank,c,json.dumps(dict(b=json.loads(b),w=json.loads(w),box=json.loads(box))),t
with db:
    if db.execute("select count(*) from players").fetchone()[0]:
        sys.exit("Player saves present. Use a separate emulator for a new puzzle version.")
    db.execute("delete from puzzles")
    db.executemany("insert into puzzles values (?,?,?,?,?,?)",records())
    assert db.execute('select count(distinct r) from puzzles').fetchone()[0]==22
print('Local puzzles:',db.execute('select count(*) from puzzles').fetchone()[0])
