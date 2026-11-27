import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {parallelPageQuery,parallelShelfJoin,parallelSkewJoin} from '../src/valley-parallel-queries.js';

const db=new DatabaseSync(':memory:');
try{
 db.exec(`
 CREATE TABLE freight (page INTEGER, weight INTEGER);
 INSERT INTO freight VALUES
  (1,2),(1,6),(2,1),(2,2),(3,8),(3,1),(4,1),(4,2),(5,10),(5,13),(6,1),(6,9);
 CREATE TABLE dispatch(id TEXT,key INTEGER);
 CREATE TABLE receipt(id TEXT,key INTEGER);
 `);
 const query=db.prepare(`
  SELECT AVG(weight) AS mean,SUM(weight) AS sum,COUNT(weight) AS count
  FROM freight WHERE weight>=8
 `);
 const result=query.get(),workers=parallelPageQuery(0);
 const weights=db.prepare('SELECT weight FROM freight WHERE weight>=8 ORDER BY weight').all();
 assert.deepEqual(workers.flatMap(worker=>worker.selected).sort((a,b)=>a-b),weights.map(row=>row.weight));
 assert.equal(workers.reduce((sum,worker)=>sum+worker.sum,0),result.sum);
 assert.equal(workers.reduce((sum,worker)=>sum+worker.count,0),result.count);
 assert.equal(result.mean,result.sum/result.count);

 const left=db.prepare('INSERT INTO dispatch VALUES (?,?)'),right=db.prepare('INSERT INTO receipt VALUES (?,?)');
 const join=db.prepare('SELECT d.id AS l,r.id AS r FROM dispatch AS d JOIN receipt AS r USING (key)');
 const compare=(leftKeys,rightKeys,methods)=>{
  db.exec('DELETE FROM dispatch; DELETE FROM receipt;');
  leftKeys.forEach((key,index)=>left.run('L'+(index+1),key));
  rightKeys.forEach((key,index)=>right.run('R'+(index+1),key));
  const expected=join.all().map(row=>row.l+'・'+row.r).sort();
  for(const workers of methods)assert.deepEqual(workers.flatMap(worker=>worker.pairs).sort(),expected);
 };
 compare([1,1,2,3,3,4],[3,4,4,1,1,2],[parallelShelfJoin(0).workers]);
 compare([1,1,1,1,2],[1,1,1,1,2],[parallelSkewJoin(0),parallelSkewJoin(1)]);
 console.log({sqlite:db.prepare('SELECT sqlite_version() AS version').get().version,
  filteredRows:result.count,mean:result.mean,joinArrangements:3});
}finally{
 db.close();
}
