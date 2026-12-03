import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {harborSecurityByDesign} from '../src/workshop-design-a-harbor-timetable-service-with-security-built-in.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=harborSecurityByDesign;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["誰でも時刻を読む","認められた当番の申請を確認し記録する","確認済みの掲示と、その時点を示す"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["読むことができ、変更はできない","前の担当は変更できず、新担当には必要な権限だけ渡る","確認済みの掲示に切り替わり、古い時刻だと分かる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-design-a-harbor-timetable-service-with-security-built-in';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-sec-society')?.available.includes(id)??false;
 assert.equal(visible(["workshop-turn-incident-reporting-rules-into-controls-and-check-missing-evidence"]),false);
 assert.equal(visible(["workshop-report-a-harbor-archive-weakness-within-the-agreed-scope"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(harborSecurityByDesign).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-design-a-harbor-timetable-service-with-security-built-in";
 const trials=[[[["work:change","run"],"旅人に出る時刻 朝の鐘"],[["gate:check","run"],"変更できない"],[["work:read","run"],"受け付けた"],[["person:old","work:change","run"],"変更できない"],[["person:keeper","run"],"変更した時刻と係を控える"]],[[["run"],"係がいま確認した値"],[["link:missing","run"],"古い札か分からない"],[["back:date","run"],"今日の時刻は不明"]]];
 for(const [stage,comparisons] of trials.entries()){
  const actions=[];
  assert.equal(replayWorkshopExperiment(id,stage,actions).done,false);
  for(const [i,[trial,expected]] of comparisons.entries()){
   actions.push(...trial);
   const view=replayWorkshopExperiment(id,stage,actions);
   assert.ok(view.observations.at(-1).includes(expected),view.observations.at(-1));
   assert.equal(view.done,i===comparisons.length-1);
  }
 }
});
