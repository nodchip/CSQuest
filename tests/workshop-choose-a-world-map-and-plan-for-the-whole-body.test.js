import test from 'node:test';
import assert from 'node:assert/strict';
import {CartConfigurationAtlas} from '../src/workshop-choose-a-world-map-and-plan-for-the-whole-body.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=CartConfigurationAtlas;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2,1]);
 assert.deepEqual(trials.maps.run([trials.maps.answer].flat()).plot.rows.map(r=>r[2]),["どの広間から目的へ行けるか","機体の幅を加味して通れるか","細かい位置や角度で通れるか"]);
 assert.deepEqual(trials.footprint.run([trials.footprint.answer].flat()).plot.rows.map(r=>r[3]),["重なる","重ならない"]);
 assert.deepEqual(trials.queue.run([trials.queue.answer].flat()).plot.rows.map(r=>r[2]),["5 歩、二マスとも通る","3 歩、障害物に重なる","5 歩、先端が (2,1) に重なる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-choose-a-world-map-and-plan-for-the-whole-body';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-ai-robotics')?.available.includes(id)??false;
 assert.equal(visible(["workshop-choose-the-sensors-and-motion-for-two-real-robot-tasks"]),false);
 assert.equal(visible(["workshop-wire-sensors-motors-and-rules-into-a-courier"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(CartConfigurationAtlas).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
