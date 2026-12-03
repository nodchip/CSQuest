import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {criticalHarborAssets} from '../src/workshop-prioritize-critical-harbor-assets-by-dependencies-and-restoration-goals.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=criticalHarborAssets;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["補修の飾りが翌日まで選べない","夜に複数の窓口や救護の通路を使えない","情報が変わると、必要な人が正しい場所へ行けない"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["現地の操作と代替の電源を確認","正規の係だけが変えられ、古い版では時点を示す","読める人を限り、不要になった情報は扱わない"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-prioritize-critical-harbor-assets-by-dependencies-and-restoration-goals';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-sec-governance')?.available.includes(id)??false;
 assert.equal(visible(["workshop-check-evidence-authority-scope-and-jurisdiction-before-using-records"]),false);
 assert.equal(visible(["workshop-document-evidence-custody-from-collection-through-disposal-and-testimony"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(criticalHarborAssets).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-prioritize-critical-harbor-assets-by-dependencies-and-restoration-goals";
 const trials=[[[["run"],"飾りを決めるのは翌朝"],[["stop:lights","run"],"夜の窓口と救護の通り"],[["stop:rescue","run"],"違う場所へ向かう"]],[[["run"],"灯りがつかない"],[["rule:ready","run"],"別の電源と現地の手"],[["asset:guide","run"],"古い控えには時刻"],[["asset:names","run"],"担当の係に必要な行だけ"]]];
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
