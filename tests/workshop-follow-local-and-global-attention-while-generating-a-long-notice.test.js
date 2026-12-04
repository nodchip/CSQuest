import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {LongContextLanguageModel} from '../src/workshop-follow-local-and-global-attention-while-generating-a-long-notice.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=LongContextLanguageModel;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,0]);
 assert.deepEqual(trials.flow.run([trials.flow.answer].flat()).plot.rows.map(r=>r[2]),["見本が一つずつ扱う文字やことばのまとまり","前の位置を参照した表現","次に置く候補の得点"]);
 assert.deepEqual(trials.window.run([trials.window.answer].flat()).plot.rows.map(r=>r[2]),["人物名は位置2","人物名は位置2","参照できない"]);
 assert.deepEqual(trials.test.run([trials.test.answer].flat()).plot.rows.map(r=>r[2]),["近い場所でも確認できる","離れた場所の関係を使えるか","参照できる量と正しさは別"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-follow-local-and-global-attention-while-generating-a-long-notice';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-ai-social-effects')?.available.includes(id)??false;
 assert.equal(visible(["workshop-test-power-predictions-by-time-and-check-the-cost-of-missed-peaks"]),false);
 assert.equal(visible(["workshop-condition-image-generation-on-the-words-that-matter-at-a-location"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(LongContextLanguageModel).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-follow-local-and-global-attention-while-generating-a-long-notice";
 const trials=[[[["run"],"北の門へ届ける"],[["position:late","run"],"どの門か、書き手に確かめる"],[["scope:global","run"],"北の門へ届ける"],[["scroll:south","run"],"南の門へ届ける"]],[[["run"],"書き足す行き先 北の門"],[["access:future","run"],"後から届く札を使っている"],[["time:later","access:prior","run"],"書き足す行き先 南の門"]],[[["run"],"行き先に合っていた知らせ 2／2"],[["scope:global","run"],"行き先に合っていた知らせ 2／2"],[["position:late","run"],"行き先に合っていた知らせ 2／2"],[["scope:local","run"],"行き先に合っていた知らせ 0／2"]]];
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
