import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {rewritePeople,rewriteOrders,rewritePlan} from '../src/query-rewrite.js';
import {
 estimateShipmentConjunction,estimateShipmentJoin,estimateShipmentRange,executeShipmentPlan,
 planningDistricts,planningShipments,planningTowns,selectShipmentPages,
} from '../src/valley-query-plans.js';

const sql=new DatabaseSync(':memory:');
try{
 sql.exec(`
 CREATE TABLE ledger(id INTEGER PRIMARY KEY, days INTEGER, kind TEXT);
 CREATE INDEX by_days ON ledger(days);
 CREATE TABLE shipments(parcel TEXT, town TEXT, ready INTEGER);
 CREATE TABLE towns(town TEXT, district TEXT);
 CREATE TABLE districts(district TEXT, open INTEGER);
 CREATE TABLE people(id TEXT, active INTEGER);
 CREATE TABLE orders(id TEXT, person TEXT, ready INTEGER);
 CREATE TABLE collected(key TEXT);
 CREATE TABLE received(key TEXT);
 INSERT INTO collected VALUES ('A'),('A'),('A'),('A'),('B'),('C');
 INSERT INTO received VALUES ('A'),('A'),('A'),('A'),('B'),('D');
 `);
 const insert=sql.prepare('INSERT INTO ledger VALUES (?,?,?)');
 [2,12,2,14,3,12,5,15,6,13,7,14,8,16,19,9].forEach((days,index)=>{
  insert.run(index+1,days,index%2?'薬':'本');
 });
 const scan=sql.prepare('SELECT id FROM ledger NOT INDEXED WHERE days>=? ORDER BY id');
 const indexed=sql.prepare('SELECT id FROM ledger INDEXED BY by_days WHERE days>=? ORDER BY id');
 for(let min=0;min<=21;min++){
  const expected=scan.all(min).map(row=>row.id);
  assert.deepEqual(indexed.all(min).map(row=>row.id),expected);
  assert.deepEqual(selectShipmentPages(min,0).rows,expected);
  assert.deepEqual(selectShipmentPages(min,1).rows,expected);
  assert.equal(estimateShipmentRange(min).actual,expected.length);
 }
 assert.equal(sql.prepare("SELECT COUNT(*) AS count FROM ledger WHERE days>=12 AND kind='薬'").get().count,
  estimateShipmentConjunction().actual);
 assert.equal(sql.prepare('SELECT COUNT(*) AS count FROM collected JOIN received USING (key)').get().count,
  estimateShipmentJoin().actual);

 const shipment=sql.prepare('INSERT INTO shipments VALUES (?,?,?)');
 for(const {parcel,town,ready} of planningShipments)shipment.run(parcel,town,Number(ready));
 const townRow=sql.prepare('INSERT INTO towns VALUES (?,?)');
 for(const {town,district} of planningTowns)townRow.run(town,district);
 const districtRow=sql.prepare('INSERT INTO districts VALUES (?,?)');
 for(const {district,open} of planningDistricts)districtRow.run(district,Number(open));
 const inner=[
  `SELECT parcel FROM (SELECT * FROM shipments WHERE ready=1) AS s
   JOIN towns AS t ON s.town=t.town
   JOIN (SELECT * FROM districts WHERE open=1) AS d ON t.district=d.district`,
  `SELECT parcel FROM shipments AS s
   JOIN (SELECT t.town,d.open FROM towns AS t JOIN districts AS d ON t.district=d.district) AS td
   ON s.town=td.town WHERE s.ready=1 AND td.open=1`,
 ];
 for(const [index,query] of inner.entries()){
  assert.deepEqual(sql.prepare(query).all().map(row=>row.parcel).sort(),executeShipmentPlan(index).parcels.sort());
 }

 const personRow=sql.prepare('INSERT INTO people VALUES (?,?)');
 for(const person of rewritePeople)personRow.run(person.id,Number(person.active));
 const orderRow=sql.prepare('INSERT INTO orders VALUES (?,?,?)');
 for(const order of rewriteOrders)orderRow.run(order.id,order.person,Number(order.ready));
 const outer={
  outerBefore:'LEFT JOIN (SELECT * FROM orders WHERE ready=1) AS o ON o.person=p.id',
  outerOn:'LEFT JOIN orders AS o ON o.person=p.id AND o.ready=1',
  outerWhere:'LEFT JOIN orders AS o ON o.person=p.id WHERE o.ready=1',
 };
 for(const [mode,join] of Object.entries(outer)){
  const actual=sql.prepare('SELECT p.id AS person,o.id AS item FROM people AS p '+join+' ORDER BY p.id').all();
  assert.deepEqual(actual.map(row=>row.person+'・'+(row.item??'なし')),rewritePlan(mode).at(-1).rows);
 }
 console.log({sqlite:sql.prepare('SELECT sqlite_version() AS version').get().version,rangeThresholds:22,
  counts:2,innerPlans:inner.length,outerPlans:Object.keys(outer).length});
}finally{
 sql.close();
}
