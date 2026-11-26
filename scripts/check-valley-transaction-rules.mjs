import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {readUncommittedTimeline,snapshotTimeline} from '../src/valley-transaction-rules.js';

const reference=spawnSync(process.platform==='win32'?'python':'python3',['-X','utf8','-c',`
from contextlib import closing
import json, sqlite3, tempfile
from pathlib import Path

def read(writer, reader):
    stock = lambda: reader.execute("SELECT quantity FROM stock").fetchone()[0]
    before = stock()
    writer.execute("BEGIN")
    writer.execute("UPDATE stock SET quantity = 1")
    staged = stock()
    writer.execute("ROLLBACK")
    return [before, staged, stock()]

def dirty_timeline():
    uri = 'file:stock?mode=memory&cache=shared'
    with closing(sqlite3.connect(uri, uri=True, isolation_level=None)) as writer, \\
         closing(sqlite3.connect(uri, uri=True, isolation_level=None)) as reader:
        writer.executescript("CREATE TABLE stock(quantity INTEGER); INSERT INTO stock VALUES (5);")
        reader.execute('PRAGMA read_uncommitted = ON')
        return read(writer, reader)

with tempfile.TemporaryDirectory() as tmp:
    path = str(Path(tmp) / 'stock.db')
    with closing(sqlite3.connect(path, isolation_level=None)) as writer, \\
         closing(sqlite3.connect(path, isolation_level=None)) as reader:
        writer.executescript("PRAGMA journal_mode = WAL; CREATE TABLE stock(quantity INTEGER); INSERT INTO stock VALUES (5);")
        committed_reads = read(writer, reader)
        writer.executescript("DROP TABLE stock; CREATE TABLE stock(id TEXT, quantity INTEGER); INSERT INTO stock VALUES ('S1',5),('S2',2);")
        record = lambda: reader.execute("SELECT quantity FROM stock WHERE id = 'S1'").fetchone()[0]
        eligible = lambda: [row[0] for row in reader.execute("SELECT id FROM stock WHERE quantity >= 3 ORDER BY id")]
        reader.execute("BEGIN")
        quantity_before, range_before = record(), eligible()
        writer.executescript("BEGIN; UPDATE stock SET quantity = 4 WHERE id = 'S1'; INSERT INTO stock VALUES ('S4',6); COMMIT;")
        snapshot = {'quantities':[quantity_before,record()], 'ranges':[range_before,eligible()]}
        reader.execute("COMMIT")
        renewed_read = {'quantities':[quantity_before,record()], 'ranges':[range_before,eligible()]}
    with closing(sqlite3.connect(path, isolation_level=None)) as reopened:
        assert reopened.execute("SELECT quantity FROM stock WHERE id = 'S1'").fetchone()[0] == 4
print(json.dumps({'version': sqlite3.sqlite_version, 'dirty': dirty_timeline(), 'committed': committed_reads, 'snapshot': snapshot, 'renewed': renewed_read}))
`],{encoding:'utf8'});
if(reference.status!==0)throw new Error(reference.stderr||'SQLite comparison failed');
const result=JSON.parse(reference.stdout);
assert.deepEqual(result.dirty,readUncommittedTimeline(0));
assert.deepEqual(result.committed,readUncommittedTimeline(1));
assert.deepEqual(result.snapshot,snapshotTimeline(2));
assert.deepEqual(result.renewed,snapshotTimeline(1));
console.log(`SQLite ${result.version}: dirty read, committed read, stable snapshot, refreshed result, and database reopen matched.`);
