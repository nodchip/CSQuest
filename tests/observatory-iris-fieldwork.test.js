import test from 'node:test';
import assert from 'node:assert/strict';
import {checkNewEntrance,newEntrances,validNewEntranceDrafts} from '../src/new-entrances.js';
import {irisPartition} from '../src/iris-learning.js';
import {flowerMetrics,flowerValidationByCount,runFlowerFeatures,runFlowerLeak,runFlowerMetrics,runFlowerModel,runFlowerNeighbors,runFlowerSplit} from '../src/observatory-iris-fieldwork.js';

test('all data splits preserve balance without reusing observations, and the best k is selected using validation',()=>{
 const groups=irisPartition();
 assert.deepEqual(Object.values(groups).map(rows=>[rows.length,rows.filter(row=>row[2]===1).length]),[[60,30],[20,10],[20,10]]);
 assert.equal(new Set(Object.values(groups).flat()).size,100);
 assert.deepEqual(flowerValidationByCount().map(({count,correct})=>[count,correct]),[[1,20],[3,19],[5,19],[59,18]]);
 assert.equal(runFlowerModel([2]).ok,false);
 assert.equal(runFlowerModel([3]).ok,true);
});

test('held-out confusion counts give the expected metrics, including undefined precision',()=>{
 assert.deepEqual(flowerMetrics({tp:10,tn:9,fp:1,fn:0}),{total:20,accuracy:19/20,error:1/20,precision:10/11,recall:1});
 assert.deepEqual(flowerMetrics({tp:0,tn:10,fp:0,fn:10}),{total:20,accuracy:1/2,error:1/2,precision:null,recall:0});
 assert.match(runFlowerMetrics([0,1,2]).lines.at(-1),/適合率は定義できません/);
 const {lines}=runFlowerLeak([0,1,3]);
 assert.match(lines[0],/48.93 → 48.93/);
 assert.match(lines[1],/49.31 → 49.98/);
});

test('all question choices agree with progression and the unfinished selection resumes',()=>{
 const id='observatory-iris-fieldwork',trials=[runFlowerFeatures,runFlowerSplit,runFlowerModel,runFlowerNeighbors,runFlowerMetrics,runFlowerLeak];
 for(const [index,run] of trials.entries()){
  const orders=[[]],options=newEntrances[id].scenarios[index].choices.map((_,i)=>i);
  for(const previous of orders)for(const value of options){
   if(!previous.includes(value))orders.push([...previous,value]);
  }
  for(const choice of orders)assert.equal(run(choice).ok,checkNewEntrance(id,index,choice),index+':'+choice);
 }
 assert.equal(validNewEntranceDrafts({[id]:[[0,1,2],[0,1,2]]},{[id]:[2]}),true);
});
