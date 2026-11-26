import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {buildStockSchema,probeStockSchema,stockRows,stockTowns,stockInsert,stockUpdate,stockQuantityTrigger,stockDeleteTrigger} from '../src/valley-schema-cards.js';

const schemas=Array.from({length:64},(_,mask)=>{
 const choice=[0,1,2,3,4,5].filter(i=>mask&(1<<i));
 return {sql:buildStockSchema(choice),...probeStockSchema(choice)};
});
const changeCases=[0,1,2].flatMap(index=>[stockInsert(index),stockUpdate(index),stockUpdate(index,true)]);
const quantityCases=[0,1,2,3].map(stockQuantityTrigger);
const archiveCases=[0,1,2,3].map(stockDeleteTrigger);
const reference=spawnSync(process.platform==='win32'?'python':'python3',['-X','utf8','-c',`
import json, sqlite3, sys
data = json.load(sys.stdin)
def open_database(ddl, trigger=None):
    db = sqlite3.connect(':memory:')
    db.executescript("PRAGMA foreign_keys = ON; CREATE TABLE town (id TEXT PRIMARY KEY);")
    db.executemany("INSERT INTO town VALUES (?)", [[town] for town in data['towns']])
    db.execute(ddl)
    db.executemany('INSERT INTO stock VALUES (?, ?, ?, ?)', data['rows'])
    if trigger:
        db.executescript("CREATE TABLE quantity_log (id TEXT, before INTEGER, after INTEGER); CREATE TABLE archived_stock (id TEXT, quantity INTEGER);")
        db.execute(trigger)
    return db

def execute(db, sql):
    try:
        db.execute(sql)
        return True
    except sqlite3.IntegrityError:
        return False

def probe(ddl):
    try:
        with open_database(ddl['sql']) as db:
            accepted = []
            for probe in ddl['probes']:
                db.execute('SAVEPOINT stock_probe')
                accepted.append(execute(db, probe['sql']))
                db.execute('ROLLBACK TO stock_probe')
                db.execute('RELEASE stock_probe')
            return {'setup': True, 'accepted': accepted}
    except sqlite3.IntegrityError:
        return {'setup': False, 'accepted': []}

def change(ddl, stmt):
    with open_database(ddl) as db:
        accepted = execute(db, stmt['sql'])
        return {'accepted': accepted, 'rows': list(db.execute('SELECT * FROM stock ORDER BY id'))}

def trial(ddl, trigger, log_table):
    outcomes = []
    for case in trigger['trials']:
        with open_database(ddl, trigger['sql']) as db:
            execute(db, case['sql'])
            outcomes.append(list(db.execute('SELECT * FROM ' + log_table)))
    return outcomes

ddl = data['ddl']
print(json.dumps({
    'version': sqlite3.sqlite_version,
    'probes': [probe(case) for case in data['schemas']],
    'changes': [change(ddl, case) for case in data['changes']],
    'quantity': [trial(ddl, case, 'quantity_log') for case in data['quantity']],
    'archives': [trial(ddl, case, 'archived_stock') for case in data['archives']],
}))
`],{input:JSON.stringify({ddl:buildStockSchema([0,1,2,3,4]),towns:stockTowns,rows:stockRows,schemas,changes:changeCases,
 quantity:quantityCases,archives:archiveCases}),encoding:'utf8'});
if(reference.status!==0)throw new Error(reference.stderr||'SQLite comparison failed');
const {version,probes,changes,quantity,archives}=JSON.parse(reference.stdout);
assert.deepEqual(probes,schemas.map(({setup,probes})=>({setup,accepted:probes.map(probe=>!probe.error)})));
assert.deepEqual(changes,changeCases.map(({error,rows})=>({accepted:!error,rows})));
for(const [outcomes,cases] of [[quantity,quantityCases],[archives,archiveCases]])assert.deepEqual(outcomes,cases.map(item=>item.trials.map(({log})=>log)));
console.log(`SQLite ${version}: ${schemas.length} schema choices, ${changeCases.length} changes and ${[...quantity,...archives].flat().length} trigger trials matched.`);
