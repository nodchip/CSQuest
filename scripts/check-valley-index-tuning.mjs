import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {coveringResult} from '../src/covering-index.js';
import {denormResult} from '../src/denormalization.js';
import {indexRows} from '../src/index-plan.js';

const db=new DatabaseSync(':memory:');
try{
 db.exec(`
 CREATE TABLE item (id TEXT PRIMARY KEY, kind TEXT, price INTEGER, name TEXT, town TEXT);
 CREATE INDEX base ON item(kind,price);
 CREATE INDEX covering_kind ON item(kind,price,name);
 CREATE INDEX covering_price ON item(price,kind,name);
 CREATE TABLE village(id INTEGER PRIMARY KEY, name TEXT);
 CREATE TABLE orders(id INTEGER PRIMARY KEY, village_id INTEGER REFERENCES village, village_name TEXT);
 INSERT INTO village VALUES(1,'森');
 INSERT INTO orders VALUES(1,1,'森'),(2,1,'森');
 `);
 const save=db.prepare('INSERT INTO item VALUES (?,?,?,?,?)');
 const names={B:'月草',C:'星草',D:'風草'};
 for(const {id,kind,price} of indexRows)save.run(id,kind,price,names[id]??id,'森');
 const query="SELECT name FROM item INDEXED BY %s WHERE kind='herb' AND price>=5 ORDER BY price";
 const plain=query.replace('%s','base'),covered=query.replace('%s','covering_kind');
 const expected=coveringResult('coverVisible').names;
 assert.deepEqual(db.prepare(plain).all().map(row=>row.name),expected);
 assert.deepEqual(db.prepare(covered).all().map(row=>row.name),expected);
 assert.doesNotMatch(db.prepare('EXPLAIN QUERY PLAN '+plain).all().map(row=>row.detail).join(),/COVERING INDEX/);
 assert.match(db.prepare('EXPLAIN QUERY PLAN '+covered).all().map(row=>row.detail).join(),/COVERING INDEX covering_kind/);
 const price="SELECT name FROM item INDEXED BY covering_price WHERE price>=8 ORDER BY price";
 assert.match(db.prepare('EXPLAIN QUERY PLAN '+price).all().map(row=>row.detail).join(),/COVERING INDEX covering_price/);
 assert.deepEqual(db.prepare(price).all().map(row=>row.name),['G','風草','H']);
 save.run('I','herb',8,'霞草','森');
 assert.deepEqual(db.prepare(covered).all().map(row=>row.name),['月草','星草','霞草','風草']);
 assert.deepEqual(db.prepare(price).all().map(row=>row.name),['霞草','G','風草','H']);

 const master=()=>db.prepare('SELECT name FROM village WHERE id=1').get().name;
 const copies=()=>db.prepare('SELECT village_name AS name FROM orders ORDER BY id').all().map(row=>row.name);
 const joined=()=>db.prepare('SELECT v.name FROM orders AS o JOIN village AS v ON v.id=o.village_id ORDER BY o.id')
  .all().map(row=>row.name);
 const rename=db.prepare("UPDATE village SET name='新森' WHERE id=1");
 const copiedName=db.prepare("UPDATE orders SET village_name='新森' WHERE village_id=1");
 for(const [statement,commit,mask] of [
  ["UPDATE orders SET village_name='新森' WHERE id=1",false,3],
  ['',false,1],
  ["UPDATE orders SET village_name='新森' WHERE village_id=1",true,7],
 ]){
  db.exec('BEGIN');
  assert.equal(Number(rename.run().changes),1);
  if(statement){
   const changes=commit?copiedName.run().changes:db.prepare(statement).run().changes;
   assert.equal(Number(changes),commit?2:1);
  }
  const expected=denormResult('copied',mask);
  assert.equal(master(),expected.master);
  assert.deepEqual(copies(),expected.orders);
  assert.deepEqual(joined(),['新森','新森']);
  db.exec(commit?'COMMIT':'ROLLBACK');
  assert.deepEqual(copies(),commit?['新森','新森']:['森','森']);
  assert.equal(master(),commit?'新森':'森');
 }
 console.log({sqlite:db.prepare('SELECT sqlite_version() AS version').get().version,
  plans:3,insertChecked:true,renameTrials:3});
}finally{
 db.close();
}
