import test from 'node:test';
import assert from 'node:assert/strict';
import {mechanicsDynamicsAndExperience} from '../src/workshop-connect-game-rules-emerging-play-and-the-experience-players-report.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=mechanicsDynamicsAndExperience;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["一手ずつ使い、両方の灯りを点けるという規則","残りの手を見て先に順を考える、二人で相談する","考えが合った発見や、残り一手での緊張など、遊ぶ人の経験"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["取った行動、待ち時間や使う人が変わるか","急がない人も遊べるか。緊張や発見がどう変わるかを聞く","作った人の意図と、実際の経験を分ける"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-connect-game-rules-emerging-play-and-the-experience-players-report';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-game')?.available.includes(id)??false;
 assert.equal(visible(["workshop-select-an-engine-and-development-tools-for-a-story-or-three-dimensional-game"]),false);
 assert.equal(visible(["workshop-implement-and-test-an-original-three-turn-lantern-game-in-the-browser"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(mechanicsDynamicsAndExperience).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
