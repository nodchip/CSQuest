import test from 'node:test';
import assert from 'node:assert/strict';
import {guideBriefingReach,guideBriefingTrials} from '../src/guide-bridge-briefing.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';

test('すべての手段の組を試し、必要な三人に届く条件と扱う範囲を確かめる',()=>{
 for(let mask=0;mask<16;mask++){
  const selected=[0,1,2,3].filter(index=>mask&(1<<index));
  const rows=guideBriefingReach(selected);
  assert.deepEqual(rows.map(row=>row[1]),[1,2,4].map(bit=>mask&bit?'届く':'届かない'));
  assert.equal(guideBriefingTrials.channels.run(selected).ok,mask===7);
 }
 assert.equal(guideBriefingTrials.documents.run([0]).ok,false);
 assert.match(guideBriefingTrials.documents.run([0]).lines[0],/再開を断定/);
});

test('点検依頼の後に開き、七場面で正しい案内の判定を照合する',()=>{
 const id='guide-bridge-briefing';
 const visible=done=>lateRegionQuestGroups('guide',done,false).find(group=>group.id==='local-16').available.includes(id);
 assert.equal(visible([]),false);
 assert.equal(visible(['guide-notice-review']),true);
 assert.equal(newEntrances[id].scenarios.length,7);
 Object.values(guideBriefingTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],[0,1],[0,1,2],[2,1,0],[2,0,1],[0,0,2]])assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice));
 });
});
