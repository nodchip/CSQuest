import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {ferryDependencyLifecycle} from '../src/workshop-update-a-verified-ferry-component-and-check-all-installed-versions.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=ferryDependencyLifecycle;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["案内帳に部品Aの版を記録","直接は選んでいないが版の一覧に出る","Bの影響を受ける版と正式な更新の入手先"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["互換性、必要な権限、戻すか代替する計画","段階的に適用して、必要な機能を照合","各窓口が使う実際の版と、保護・監視の状態"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-update-a-verified-ferry-component-and-check-all-installed-versions';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-sec-coding')?.available.includes(id)??false;
 assert.equal(visible(["workshop-review-malware-alert-thresholds-using-synthetic-labeled-records"]),false);
 assert.equal(visible(["workshop-restore-a-harbor-service-from-separately-protected-clean-copies"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(ferryDependencyLifecycle).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-update-a-verified-ferry-component-and-check-all-installed-versions";
 const trials=[[[["run"],"土台の版しか分からない"],[["record:inner","run"],"時刻を読む部品の前の版が見つかった"],[["record:source","run"],"送り手が直した版とを照合できた"]],[[["run"],"棚の札だけでは窓口の版は分からない"],[["step:trial","check:live","run"],"確かめられた窓口 1か所"],[["step:all","run"],"確かめられた窓口 3か所"]]];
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
