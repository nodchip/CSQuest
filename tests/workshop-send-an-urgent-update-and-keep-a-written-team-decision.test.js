import test from 'node:test';
import assert from 'node:assert/strict';
import {formalAndInformalTeamCommunication} from '../src/workshop-send-an-urgent-update-and-keep-a-written-team-decision.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=formalAndInformalTeamCommunication;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["閉鎖の札をいま差し替える","どの版、理由、担当、いつまでに確認するか","使える迂回先と次に更新する目安"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["15時の点検で西門が閉鎖。東門は通過可","掲示担当が15時15分までに更新","隣村は同じ版に変えたら返事。再開時刻は未定"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-send-an-urgent-update-and-keep-a-written-team-decision';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-se-teamwork')?.available.includes(id)??false;
 assert.equal(visible(["workshop-pick-what-data-an-immersive-bridge-exhibit-really-needs"]),false);
 assert.equal(visible(["workshop-compare-two-recent-documented-cases-of-exclusion-in-design"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(formalAndInformalTeamCommunication).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
