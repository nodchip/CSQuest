import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {guideResearchPrivacyTrials} from '../src/guide-research-privacy.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';

test('対象の三制度と研究の三原則を照合し、無条件の適用と例外を区別する',()=>{
 const trials=guideResearchPrivacyTrials;
 assert.equal(trials.jurisdictions.run([2,0,1]).ok,true);
 assert.equal(trials.jurisdictions.run([2,1,0]).ok,false);
 assert.equal(trials.rights.run([1]).ok,false);
 assert.equal(trials.health.run([1]).ok,false);
 assert.equal(trials.ai.run([1]).ok,true);
 assert.equal(trials.ai.run([0]).ok,false);
 assert.deepEqual(trials.belmont.run([1,0,2]).plot.rows.map(row=>row[0]),['人格の尊重','善行','正義']);
});

test('集まりの記録を調べた後に開き、七場面で判定を照合する',()=>{
 const id='guide-research-privacy';
 const visible=done=>lateRegionQuestGroups('guide',done,false).find(x=>x.id==='local-22').available.includes(id);
 assert.equal(visible([]),false);
 assert.equal(visible(['guide-privacy-context']),true);
 assert.equal(newEntrances[id].scenarios.length,7);
 Object.values(guideResearchPrivacyTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],[0,1],[1,0,2],[2,0,1],[2,1,0]])assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice));
 });
});

test('trial results determine advancement',()=>{
 const id="guide-research-privacy";
 const trials=[[[["run"],"必要な住所と新しい用途の確認"],[["visit:care","rule:care","run"],"診療所と預かり手の役割"],[["visit:work","rule:work","run"],"働く場か、医療や安全のためか"]],[[["actor:check","run"],"配達の係が必要な住所を読めた"],[["purpose:shop","actor:pass","run"],"商人にも渡った"],[["actor:check","run"],"店の知らせ用の提供は確認を待つ"]],[[["run"],"本人の住所の控えを見せる"],[["wish:fix","run"],"正しい住所に直す"],[["wish:erase","run"],"この仕事で要らない控えを消す"],[["hold:yes","run"],"残す理由を伝え"]],[[["run"],"診察する係"],[["record:keeper","run"],"診療所の代わりに控えを預かる係"],[["record:own","run"],"手帳を誰に見せるかを考える"]],[[["run"],"使う案は止める"],[["use:care","run"],"役に立つ証拠と許可はあるか"],[["use:festival","run"],"説明と使う情報を確かめる"]],[[["run"],"毎回同じ集落に頼む"],[["invite:choose","run"],"説明を聞いて旅人が選べる"],[["risk:brief","run"],"名前を残さず、短い時間で試せる"],[["load:shared","run"],"三つの集落に声をかける"]],[[["run"],"店の案内に使うことは聞いていない"],[["plan:explain","run"],"店の案内への利用も自分で選べる"]]];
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
