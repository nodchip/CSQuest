import test from 'node:test';
import assert from 'node:assert/strict';
import {runHarborShelfTrial,runHarborRouteTrial,runHarborUndoTrial} from '../src/harbor-manifest-trial.js';
import {checkNewEntrance,validNewEntranceDrafts} from '../src/new-entrances.js';

function plans(cards){
 return [[],...cards.flatMap(card=>plans(cards.filter(other=>other!==card)).map(plan=>[card,...plan]))];
}

test('the three trials and answer checker agree for every ordered selection',()=>{
 const trials=[[0,4,runHarborShelfTrial],[2,4,runHarborRouteTrial],[3,5,runHarborUndoTrial]];
 for(const [scene,size,run] of trials){
  for(const plan of plans(Array.from({length:size},(_,i)=>i))){
   assert.equal(run(plan).ok,checkNewEntrance('harbor-manifest-tools',scene,plan),`${scene}: ${plan}`);
  }
 }
});

test('a tuple becomes a named record and empty positions stay in the shelf array',()=>{
 assert.deepEqual(runHarborShelfTrial([0,2]).lines,['棚1：番号 A、品名 薬草。','棚2：荷物なし。','棚3：番号 B、品名 手紙。']);
 assert.match(runHarborShelfTrial([0,3]).lines[1],/棚2：番号 B/);
 assert.match(runHarborShelfTrial([1,2]).lines[0],/番号 薬草、品名 A/);
});

test('both linked-list changes preserve the intended path and wrong order loses reachability',()=>{
 const {lines}=runHarborRouteTrial([0,1,2]);
 assert.match(lines[1],/A → X → B → C/);
 assert.match(lines[2],/A → X → C/);
 assert.match(runHarborRouteTrial([1,0,2]).lines[1],/先頭からたどれず/);
 assert.match(runHarborRouteTrial([3]).lines[0],/また通った場所に戻ります/);
});

test('peek keeps both snapshots and LIFO restores the most recent prior state',()=>{
 const {lines}=runHarborUndoTrial([0,1,2,3]);
 assert.match(lines[2],/発送済み Ａ。記録は2枚のまま/);
 assert.match(lines[3],/発送済みは Ａ。記録は残り1枚/);
 assert.match(runHarborUndoTrial([0,1,2,4]).lines[3],/発送済みは なし/);
 assert.match(runHarborUndoTrial([3]).lines[0],/戻せる変更がありません/);
 const id='harbor-manifest-tools';
 assert.equal(validNewEntranceDrafts({[id]:[[0,2],[2],[0,1,2]]},{[id]:[0,1]}),true);
});
