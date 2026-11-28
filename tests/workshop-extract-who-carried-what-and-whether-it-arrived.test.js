import test from 'node:test';
import assert from 'node:assert/strict';
import {CourierExtractionModel} from '../src/workshop-extract-who-carried-what-and-whether-it-arrived.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=CourierExtractionModel;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2,1]);
 assert.deepEqual(trials.roles.run([trials.roles.answer].flat()).plot.rows.map(r=>r[3]),["灯","油","芯"]);
 assert.deepEqual(trials.statuses.run([trials.statuses.answer].flat()).plot.rows.map(r=>r[3]),["着いた","着かなかった","着く予定"]);
 assert.deepEqual(trials.uncertain.run([trials.uncertain.answer].flat()).plot.rows.map(r=>r[2]),["「届けた」に主語の記載なし"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-extract-who-carried-what-and-whether-it-arrived';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='read-meaning-in-the-words-and-their-context')?.available.includes(id)??false;
 assert.equal(visible(["workshop-reserve-a-chance-for-an-unseen-word-and-follow-hidden-tags"]),false);
 assert.equal(visible(["workshop-rank-notices-by-rare-words-and-measure-what-was-missed"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(CourierExtractionModel).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
