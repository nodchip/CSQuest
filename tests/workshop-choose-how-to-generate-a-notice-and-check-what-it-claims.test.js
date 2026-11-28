import test from 'node:test';
import assert from 'node:assert/strict';
import {NoticeLanguageSampler} from '../src/workshop-choose-how-to-generate-a-notice-and-check-what-it-claims.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=NoticeLanguageSampler;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2,1]);
 assert.deepEqual(trials.condition.run([trials.condition.answer].flat()).plot.rows.map(r=>r[3]),["見張る 0.10","時 0.20"]);
 assert.deepEqual(trials.choose.run([trials.choose.answer].flat()).plot.rows.map(r=>r[2]),["1","0.60","18/23"]);
 assert.deepEqual(trials.verify.run([trials.verify.answer].flat()).plot.rows.map(r=>r[1]),["東の門は点検のため終日閉鎖","西の門の記録は未着"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-choose-how-to-generate-a-notice-and-check-what-it-claims';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='read-meaning-in-the-words-and-their-context')?.available.includes(id)??false;
 assert.equal(visible(["workshop-use-the-right-earlier-words-with-masked-attention"]),false);
 assert.equal(visible(["workshop-match-a-description-to-a-picture-without-using-a-fixed-image-label"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(NoticeLanguageSampler).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
