import test from 'node:test';
import assert from 'node:assert/strict';
import {WorkshopHumanOversight} from '../src/workshop-keep-human-oversight-and-read-where-responsibility-lies.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=WorkshopHumanOversight;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,0]);
 assert.deepEqual(trials.incident.run([trials.incident.answer].flat()).plot.rows.map(r=>r[2]),["観測結果と制御の記録を検証","介入が必要な場面と負担を見直す","試験条件、訓練、監督を見直す"]);
 assert.deepEqual(trials.supervise.run([trials.supervise.answer].flat()).plot.rows.map(r=>r[2]),["止めたいときに止められる","人が状況を確認するまで停止","確認した人が再開を決める"]);
 assert.deepEqual(trials.ethics.run([trials.ethics.answer].flat()).plot.rows.map(r=>r[1]),["禁止を提案","禁止を提案","厳しい規制を提案"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-keep-human-oversight-and-read-where-responsibility-lies';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-ai-robotics')?.available.includes(id)??false;
 assert.equal(visible(["workshop-ask-before-helping-and-check-when-old-success-does-not-transfer"]),false);
 assert.equal(visible(["workshop-read-robot-employment-research-and-choose-rights-for-workers"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(WorkshopHumanOversight).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
