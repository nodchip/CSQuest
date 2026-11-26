import {test} from 'node:test';
import assert from 'node:assert/strict';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {probeStockSchema,stockInsert,stockUpdate,stockQuantityTrigger,stockDeleteTrigger,runSchemaCards,runStockInsert,runStockUpdate,runStockCondition,runStockQuantityTrigger,runStockDeleteTrigger} from '../src/valley-schema-cards.js';

test('札番号・参照先・必須欄・束数・組の一意性を別々に検査する',()=>{
 const {setup,probes}=probeStockSchema([0,1,2,3,4]);
 assert.equal(setup,true);
 assert.deepEqual(probes.map(({error})=>error),['','札番号','札番号','村の参照','薬草名','束数','束数','村と薬草の組']);
 assert.deepEqual(probeStockSchema([0,1,2,3,5]),{setup:false,probes:[]});
 assert.deepEqual(probeStockSchema([0,1,2,4]).probes.slice(5,7).map(({error})=>error),['','']);
});

test('INSERT は０束の札を保存し、未知の村と重複を拒否する',()=>{
 assert.deepEqual([0,1,2].map(index=>stockInsert(index).rows.length),[3,4,3]);
 assert.deepEqual(stockInsert(1).rows.at(-1),['S4','B','sage',0]);
});

test('対象行を指定して更新し、途中で失敗すると文全体を取り消す',()=>{
 const quantities=result=>result.rows.map(row=>row[3]);
 assert.deepEqual(quantities(stockUpdate(0)),[7,4,3]);
 assert.deepEqual(quantities(stockUpdate(1)),[7,4,5]);
 assert.deepEqual(quantities(stockUpdate(2)),[5,4,3]);
 assert.deepEqual(quantities(stockUpdate(0,true)),[1,2,3]);
 assert.deepEqual(quantities(stockUpdate(2,true)),[5,2,3]);
 assert.equal(stockUpdate(2,true).error,'束数');
});

test('束数の変更時だけ OLD と NEW を記録し、削除時は OLD を保存する',()=>{
 assert.deepEqual(stockQuantityTrigger(1).trials.map(trial=>trial.log),[[['S2',2,4]],[],[],[]]);
 assert.deepEqual(stockQuantityTrigger(0).trials.map(trial=>trial.log),[[['S2',2,4]],[['S2',2,2]],[['S2',2,2]],[]]);
 assert.deepEqual(stockQuantityTrigger(3).trials[0].log,[['S2',2,2]]);
 assert.deepEqual(stockDeleteTrigger(3).trials[0].log,[['S2',0]]);
 assert.deepEqual(stockDeleteTrigger(0).trials[0].log,[['S2',2]]);
 assert.deepEqual(stockDeleteTrigger(1).trials[0].log,[]);
 assert.deepEqual(stockDeleteTrigger(0).rows.map(row=>row[0]),['S1','S3']);
});

test('６段階の判定と試行は、それぞれ未選択を拒否する',()=>{
 const id='valley-schema-cards',steps=newEntrances[id].scenarios;
 const trials=[runSchemaCards,runStockInsert,runStockUpdate,runStockCondition,runStockQuantityTrigger,runStockDeleteTrigger];
 assert.equal(steps.length,trials.length);
 for(const [index,step] of steps.entries()){
  assert.equal(checkNewEntrance(id,index,step.answer),true);
  assert.equal(trials[index](step.answer).ok,true);
  assert.equal(checkNewEntrance(id,index,[]),false);
  assert.equal(trials[index]([]).ok,false);
 }
});
