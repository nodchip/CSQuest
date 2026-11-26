import {test} from 'node:test';
import assert from 'node:assert/strict';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {diagramChoices,modelInsertTrials,modelSchema,runConceptualParts,runDiagramChoice,runModelParts,runRelationalModel} from '../src/valley-er-model.js';

test('概念モデルで参加時刻の場所と各端の最小・最大を選ぶ',()=>{
 assert.equal(runConceptualParts([0,1,2]).ok,false);
 assert.equal(runConceptualParts([0,2,3]).ok,true);
 assert.deepEqual(diagramChoices[1],[[1,1,0,null],[0,1,0,1],[0,null,0,null]]);
 assert.equal(runDiagramChoice([0]).ok,false);
});

test('１対多の所属に必要な参照と必須条件を調べる',()=>{
 assert.deepEqual(modelInsertTrials('village',1).accepted,[true,true,false,false,false]);
 assert.equal(modelInsertTrials('village',0).accepted[1],false);
 assert.equal(modelInsertTrials('village',2).accepted[3],true);
 assert.match(modelSchema('village',1),/village_id TEXT NOT NULL REFERENCES village/);
});

test('１対１の貸出で冒険者と紋章のそれぞれに一意性が必要',()=>{
 assert.deepEqual(modelInsertTrials('badge',2).rows,[['A','月章'],['B','星章']]);
 assert.equal(modelInsertTrials('badge',0).accepted[1],true);
 assert.equal(modelInsertTrials('badge',1).accepted[2],true);
});

test('多対多の参加の組に時刻を記録し、同じ組の重複を許さない',()=>{
 assert.deepEqual(modelInsertTrials('quest',0).accepted,[true,true,true,false,false]);
 assert.equal(modelInsertTrials('quest',1).accepted[1],false);
 assert.equal(modelInsertTrials('quest',2).accepted[3],true);
 assert.match(modelSchema('quest',0),/accepted_at TEXT NOT NULL, PRIMARY KEY \(member_id, quest_id\)/);
});

test('６段階の試行と達成判定が正答を受理し、未選択は受理しない',()=>{
 const id='valley-er-model',steps=newEntrances[id].scenarios;
 const trials=[runConceptualParts,runDiagramChoice,runModelParts,choice=>runRelationalModel(choice,'village'),
  choice=>runRelationalModel(choice,'badge'),choice=>runRelationalModel(choice,'quest')];
 assert.equal(steps.length,trials.length);
 for(const [index,step] of steps.entries()){
  assert.equal(checkNewEntrance(id,index,step.answer),true);
  assert.equal(trials[index](step.answer).ok,true);
  assert.equal(checkNewEntrance(id,index,[]),false);
  assert.equal(trials[index]([]).ok,false);
 }
});
