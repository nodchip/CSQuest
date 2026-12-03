import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {SupportImpactCouncil} from '../src/workshop-look-at-who-was-offered-help-and-design-a-way-to-appeal.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=SupportImpactCouncil;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2,1]);
 assert.deepEqual(trials.impact.run([trials.impact.answer].flat()).plot.rows.map(r=>r[1]),["17.7%","46.5%"]);
 assert.deepEqual(trials.ethics.run([trials.ethics.answer].flat()).plot.rows.map(r=>r[2]),["別の申し込み方法","再確認と見逃しの調査","用途と閲覧を制限する"]);
 assert.deepEqual(trials.explain.run([trials.explain.answer].flat()).plot.rows.map(r=>r[1]),["目的と、当時使った記録の種類","訂正と、人による見直しの方法","評価で分かった見逃しと使う条件"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-look-at-who-was-offered-help-and-design-a-way-to-appeal';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-ai-social-effects')?.available.includes(id)??false;
 assert.equal(visible(["workshop-clean-support-records-and-keep-track-of-whose-data-is-missing"]),false);
 assert.equal(visible(["workshop-check-the-prediction-target-and-measure-whose-need-was-missed"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(SupportImpactCouncil).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-look-at-who-was-offered-help-and-design-a-way-to-appeal";
 const trials=[[[["run"],"丘から選ばれた家 0"],[["target:need","run"],"丘から選ばれた家 2"]],[[["run"],"見直しの便 送り先を知らない"],[["notice:grounds","run"],"見直しの便 受け取ったが照合していない"],[["review:check","run"],"薪の便 受け取れる"]],[[["run"],"窓口に届かなかった"],[["desk:both","run"],"投書箱に届いた"]]];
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
