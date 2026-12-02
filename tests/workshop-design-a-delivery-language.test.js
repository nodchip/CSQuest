import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopDesignADeliveryLanguageTrials} from '../src/workshop-design-a-delivery-language.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopDesignADeliveryLanguageTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2,1,0]);
 assert.deepEqual(trials.grammar.run([trials.grammar.answer].flat()).plot.rows.map(r=>r[1]),["受け付ける","受け付けない","受け付けない","受け付ける"]);
 assert.deepEqual(trials.rule.run([trials.rule.answer].flat()).plot.rows.map(r=>r[1]),["取る","包む","移動する","渡す"]);
 assert.deepEqual(trials.trace.run([trials.trace.answer].flat()).plot.rows.map(r=>r[2]),["川の村の依頼と一致","川の村の依頼と品が違う","川の村の依頼と行き先が違う","実行なし"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-design-a-delivery-language';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='design-principles')?.available.includes(id)??false;
 assert.equal(visible(["workshop-checks-at-the-boundary"]),false);
 assert.equal(visible(["workshop-language-translation-costs"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopDesignADeliveryLanguageTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-design-a-delivery-language";
 const trials=[[[["run"],"包みの点検 なし"],[["method:steps","run"],"包みの点検 あり"]],[[["run"],"札の点検 品と村の位置が違う"],[["layout:missing","run"],"札の点検 村が書いていない"],[["layout:normal","run"],"札の点検 受け付けた"]],[[["run"],"道具がした仕事 取る → 包む → 移動する → 渡す"],[["method:reverse","run"],"道具がした仕事 この順では動けない"]],[[["run"],"依頼と照らす 品が違う"],[["herb:moon","place:mountain","run"],"依頼と照らす 行き先が違う"],[["place:river","run"],"依頼と照らす 川の村に月草が届いた"]]];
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
