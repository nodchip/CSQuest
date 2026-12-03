import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {wideAndNarrowNumberSlips} from '../src/workshop-compare-wide-and-narrow-number-slips.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=wideAndNarrowNumberSlips;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2,0]);
 assert.deepEqual(trials.sameSum.run([trials.sameSum.answer].flat()).plot.rows.map(r=>r[1]),["64 MiB","16 MiB","全入力が8ビットに収まる"]);
 assert.deepEqual(trials.samples.run([trials.samples.answer].flat()).plot.rows.map(r=>r[2]),["106.14 W","64.19 W","105.49 W","62.18 W"]);
 assert.deepEqual(trials.energy.run([trials.energy.answer].flat()).plot.rows.map(r=>r[2]),["13.264 mJ","12.886 mJ","測定区間で完了した回数で割る"]);
 assert.deepEqual(trials.accuracy.run([trials.accuracy.answer].flat()).plot.rows.map(r=>r[2]),["0.125","2.7","記録した整数に縮尺を掛ける"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-compare-wide-and-narrow-number-slips';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='choose-the-workshops-machines-under-real-limits')?.available.includes(id)??false;
 assert.equal(visible(["workshop-turn-the-clock-to-match-the-work"]),false);
 assert.equal(visible(["workshop-light-only-the-cores-the-forge-can-feed"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(wideAndNarrowNumberSlips).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-compare-wide-and-narrow-number-slips";
 const trials=[[[["run"],"箱に入れた印の数 32"],[["format:narrow","run"],"箱に入れた印の数 8"]],[[["run"],"力の平均 106.14"],[["format:narrow","run"],"力の平均 64.19"],[["test:two","run"],"力の平均 62.18"],[["format:wide","run"],"力の平均 105.49"]],[[["run"],"細い札、一仕事分の見積もり 13.264"],[["test:two","run"],"細い札、一仕事分の見積もり 12.886"]],[[["run"],"札を読み直した数 0.12"],[["value:2.7","run"],"札を読み直した数 1.27"],[["scale:0.025","run"],"札を読み直した数 2.7"],[["value:0.12","run"],"札を読み直した数 0.125"]]];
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
