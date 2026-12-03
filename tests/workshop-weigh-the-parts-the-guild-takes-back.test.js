import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {weighPartsTakenBack} from '../src/workshop-weigh-the-parts-the-guild-takes-back.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=weighPartsTakenBack;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2]);
 assert.deepEqual(trials.mass.run([trials.mass.answer].flat()).plot.rows.map(r=>r[2]),["新しい利用先、動作確認","回収に2.8 kg、残り1.2 kg","輸送、処理、処理できなかったもの"]);
 assert.deepEqual(trials.stats.run([trials.stats.answer].flat()).plot.rows.map(r=>r[2]),["2024年の報告で示された2022年の推計","発生量と合わせて約1,383万トン","行き先を一つに決められない"]);
 assert.deepEqual(trials.bound.run([trials.bound.answer].flat()).plot.rows.map(r=>r[2]),["装置の数、回収と処理の経路","製造、電力、運搬、処理","本当に新規製造が減ったか、重ねて計上しないか"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-weigh-the-parts-the-guild-takes-back';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='keep-the-workshops-machines-usable-over-time')?.available.includes(id)??false;
 assert.equal(visible(["workshop-change-the-valley-slowly-to-find-the-lowest-place"]),false);
 assert.equal(visible(["workshop-mend-or-replace-the-guilds-machine"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(weighPartsTakenBack).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-weigh-the-parts-the-guild-takes-back";
 const trials=[[[["run"],"使い続ける本体の重さ 20"],[["path:return","run"],"回収に運んだ分 2.8"],[["path:material","run"],"売り場に戻る原料 1.4"],[["sort:better","run"],"売り場に戻る原料 2.1"]],[[["run"],"出た量 62"],[["view:certified","run"],"記録を追えた量 13.826"],[["view:rest","run"],"記録に載らない量 48.174"]],[[["run"],"捨てた部品の重さ 1.2"],[["record:air","run"],"今回の範囲の煙の目安 0.6"],[["reused:spare","run"],"今回の範囲の煙の目安 9"]]];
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
