import test from 'node:test';
import assert from 'node:assert/strict';
import {checkNewEntrance,newEntrances,validNewEntranceDrafts} from '../src/new-entrances.js';
import {evaluatePreparedRecords,fitRecordPreparation,fitRecordScale,runPrepColor,runPrepFlow,runPrepMissing,runPrepResults,runPrepScale,scaleRecord,transformRecord} from '../src/observatory-prepare-records.js';

test('fit uses only supplied measurements, with distinct indicators and unclipped scale',()=>{
 const constants=fitRecordScale([160,160]);
 assert.equal(scaleRecord(160,constants,'standard'),0);
 assert.equal(scaleRecord(160,constants,'minmax'),0);
 const fit=fitRecordPreparation([{height:160,glow:0},{height:180,glow:1},{height:170,glow:null}]);
 assert.equal(fit.fillGlow,0.5);
 assert.equal(scaleRecord(190,fit.height,'minmax'),1.5);
 assert.deepEqual(transformRecord({height:170,glow:null,color:'purple'},fit),[0.5,0.5,1,0,0,0,1,0]);
 assert.deepEqual(transformRecord({height:170,glow:0,color:null},fit),[0.5,0,0,0,0,0,0,1]);
 assert.throws(()=>fitRecordPreparation([{height:160,glow:null}]),RangeError);
});

test('the prepared classifiers disagree in the expected rows and leakage changes the fit',()=>{
 const rows=evaluatePreparedRecords();
 assert.deepEqual(rows.map(({id,truth,nearest,centroid})=>[id,truth,nearest,centroid]),[
  ['G',1,1,1],['H',0,0,0],['I',1,0,0],['J',0,1,0],['K',1,1,1],['L',1,1,1],
 ]);
 assert.match(runPrepFlow([4]).lines[0],/160〜181/);
 assert.match(runPrepFlow([0,1,2,3]).lines[0],/160〜180/);
 assert.match(runPrepMissing([0,1,3]).lines[1],/北.*3 件.*4 件/);
 assert.match(runPrepMissing([0,1,3]).lines[2],/南.*4 件.*3 件/);
});

test('trial correctness matches all permitted interface selections and resumes a wrong order',()=>{
 const id='observatory-prepare-records',runners=[runPrepScale,runPrepMissing,runPrepColor,runPrepFlow,runPrepResults];
 for(const [index,run] of runners.entries()){
  const orders=[[]],options=newEntrances[id].scenarios[index].choices.map((_,i)=>i);
  for(const previous of orders)for(const value of options){
   if(!previous.includes(value))orders.push([...previous,value]);
  }
  for(const choice of orders)assert.equal(run(choice).ok,checkNewEntrance(id,index,choice),index+':'+choice);
 }
 assert.equal(validNewEntranceDrafts({[id]:[[0,1,2],[0,1,3],[0,2]]},{[id]:[4,2]}),true);
});
