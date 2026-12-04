import test from 'node:test';
import assert from 'node:assert/strict';
import {checkNewEntrance,validNewEntranceDrafts} from '../src/new-entrances.js';
import {runHarborStructureTrial} from '../src/harbor-structure-trial.js';

test('structure choices change order, repeated processing, and modeled lookup work',()=>{
 const correct=runHarborStructureTrial([4,1,3]);
 assert.equal(correct.ok,true);
 assert.match(correct.lines.at(-1),/受付順：A → B → C。荷物を探す操作：3回/);
 assert.match(correct.lines[2],/Aはすでに受け付けたので、2回目の札は飛ばしました/);
 const stack=runHarborStructureTrial([0,1,3]);
 assert.equal(stack.ok,false);
 assert.match(stack.lines.at(-1),/受付順：C → A → B/);
 const scan=runHarborStructureTrial([4,2,3]);
 assert.equal(scan.ok,false);
 assert.match(scan.lines.at(-1),/受付順：A → B → C。荷物を探す操作：6回/);
 const duplicate=runHarborStructureTrial([4,1,2]);
 assert.equal(duplicate.ok,false);
 assert.match(duplicate.lines.at(-1),/受付順：A → B → A → C/);
 assert.equal(runHarborStructureTrial([4,1]).ok,false);
 assert.equal(runHarborStructureTrial([4,3,1]).ok,false);
});

test('basic data operations, structure selection, and modeling questions have separate answers',()=>{
 const id='harbor-structure-choice';
 const answers=[[0],[1],[2],[0],[1],[2],[4,1,3],[0],[1]];
 const wrong=[[1],[0],[1],[2],[0],[0],[0,1,3],[1],[2]];
 for(const [index,answer] of answers.entries()){
  assert.equal(checkNewEntrance(id,index,answer),true,index);
  assert.equal(checkNewEntrance(id,index,wrong[index]),false,index);
 }
 assert.equal(validNewEntranceDrafts({[id]:answers.slice(0,6)},{[id]:[4,1]}),true);
});
