import test from 'node:test';
import assert from 'node:assert/strict';
import {situationEventAndIntervalsCases} from '../src/workshop-track-what-a-door-action-changes-and-when-a-track-is-shared.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=situationEventAndIntervalsCases;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,0,2]);
 assert.deepEqual(trials.action.run([trials.action.answer].flat()).plot.rows.map(r=>r[2]),["鍵を持ち、施錠は同じ","施錠されていないが、扉は閉じたまま","開く。室内の灯りは変わらない"]);
 assert.deepEqual(trials.event.run([trials.event.answer].flat()).plot.rows.map(r=>r[2]),["消えたまま","時刻2から点灯している","時刻3でも点灯している","時刻4では消えている"]);
 assert.deepEqual(trials.axes.run([trials.axes.answer].flat()).plot.rows.map(r=>r[2]),["[1,3)","[3,5)","時刻3の時点でAは範囲から外れる"]);
 assert.deepEqual(trials.change.run([trials.change.answer].flat()).plot.rows.map(r=>r[1]),["[3,4)","[2,3)","表にある範囲を各荷車が使用時間の間に占めるものとして調べる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-track-what-a-door-action-changes-and-when-a-track-is-shared';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='make-claims-and-follow-their-evidence')?.available.includes(id)??false;
 assert.equal(visible(["workshop-join-two-archives-on-a-shared-place-identifier"]),false);
 assert.equal(visible(["workshop-revise-the-bridge-judgment-when-a-new-notice-arrives"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(situationEventAndIntervalsCases).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
