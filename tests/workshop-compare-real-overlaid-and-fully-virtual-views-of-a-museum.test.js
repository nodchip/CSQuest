import test from 'node:test';
import assert from 'node:assert/strict';
import {museumRealityContinuum} from '../src/workshop-compare-real-overlaid-and-fully-virtual-views-of-a-museum.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=museumRealityContinuum;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.continuum.run([trials.continuum.answer].flat()).plot.rows.map(r=>r[2]),["位置に連動しない名前が画面の隅に出る","机の位置に結び付いた立体の印。机の後ろに入ると隠れる","部屋も机も印もすべて仮想"]);
 assert.deepEqual(trials.experience.run([trials.experience.answer].flat()).plot.rows.map(r=>r[2]),["同じ装置、同じ設定","展示の外から見ているように感じた"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-compare-real-overlaid-and-fully-virtual-views-of-a-museum';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-immersion')?.available.includes(id)??false;
 assert.equal(visible(["workshop-advance-a-ripple-and-keep-track-of-water-flowing-between-cells"]),false);
 assert.equal(visible(["workshop-grow-branches-and-step-a-cell-garden-using-local-rules"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(museumRealityContinuum).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
