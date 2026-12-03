import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {prioritizeTournamentFireRisks} from '../src/workshop-review-fire-and-electrical-risks-before-a-local-network-game-event.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=prioritizeTournamentFireRisks;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["入場前に荷物を移し、使える通路と出口を確認","使用を保留し、必要に応じて設備の担当者に容量や状態を確認してもらう","会場の避難手順と異常時に中止を決める当番を明示"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["開催中に通路をふさがない。使える出口を係が案内できる","問題の兆候や故障時に機器を使うのをやめ、設備担当へ連絡する","異常の記録と中止・連絡を決める。設備を作る場合は材料と製造工程の危険も見る"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-review-fire-and-electrical-risks-before-a-local-network-game-event';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-sep-game')?.available.includes(id)??false;
 assert.equal(visible(["workshop-give-a-lantern-game-visual-auditory-and-input-alternatives"]),false);
 assert.equal(visible(["workshop-review-hand-and-shoulder-strain-in-a-local-lantern-tournament"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(prioritizeTournamentFireRisks).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-review-fire-and-electrical-risks-before-a-local-network-game-event";
 const trials=[[[["run"],"問題が残ったまま人を迎える"],[["choice:wait","run"],"受け入れを待つ"],[["case:lights","run"],"設備を点検する担当"],[["case:ready","choice:open","run"],"出口と点検を確かめてから始められる"]],[[["run"],"中断を決める人を探す必要がある"],[["authority:named","run"],"当番が中断と連絡を決められる"],[["report:device","run"],"設備の担当"],[["report:shop","run"],"道具を検査する作り手"]]];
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
