import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {DigitEdgeAtelier} from '../src/workshop-read-real-ink-samples-and-find-edges-with-neighbor-differences.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=DigitEdgeAtelier;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0,2]);
 assert.deepEqual(trials.acquire.run([trials.acquire.answer].flat()).plot.rows.map(r=>r[2]),["照明、焦点、札の汚れで像が変わる","格子の細かさで残る模様が変わる","取り得る値の刻みと範囲が決まる"]);
 assert.deepEqual(trials.feature.run([trials.feature.answer].flat()).plot.rows.map(r=>r[2]),["隣の数との差の大きさが 8 以上"]);
 assert.deepEqual(trials.uses.run([trials.uses.answer].flat()).plot.rows.map(r=>r[2]),["文字や数字の候補","欠けやひびの位置","物体の位置や数"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-read-real-ink-samples-and-find-edges-with-neighbor-differences';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-ai-vision')?.available.includes(id)??false;
 assert.equal(visible(["workshop-read-robot-employment-research-and-choose-rights-for-workers"]),false);
 assert.equal(visible(["workshop-keep-human-oversight-and-read-where-responsibility-lies"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(DigitEdgeAtelier).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-read-real-ink-samples-and-find-edges-with-neighbor-differences";
 const trials=[[[["run"],"残った濃さ 0、0、7、15、13、1、0、0"],[["exposure:dim","run"],"残った濃さ 0、0、4、8、7、1、0、0"],[["width:coarse","run"],"いくつに写したか 4"],[["exposure:bright","run"],"残った濃さ 0、11、7、0"]],[[["run"],"隣との差 0、7、8、2、12、1、0"],[["min:8","run"],"印をつけたところ 3と4の間、5と6の間"],[["min:13","run"],"印をつけたところ なし"]],[[["run"],"数字の候補3"],[["job:flaw","run"],"必要な場所が分からなかった"],[["mode:place","run"],"左の下"],[["job:count","run"],"石は2つ"]]];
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
