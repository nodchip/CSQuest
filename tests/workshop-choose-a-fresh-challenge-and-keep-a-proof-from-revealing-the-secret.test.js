import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {challengeZeroKnowledgeCommitment} from '../src/workshop-choose-a-fresh-challenge-and-keep-a-proof-from-revealing-the-secret.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=challengeZeroKnowledgeCommitment;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["その通行のため新しく用意する","その問いと正規の鍵に結び付いている","使った問いと返事をもう一度そのまま受け入れない"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["証明の対象が真だと納得でき、秘密の根拠は余分に渡さない","初めは内容が隠れ、後から開くときは決めた内容を変えられない","どの性質をどの想定で保つかを区別する"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-choose-a-fresh-challenge-and-keep-a-proof-from-revealing-the-secret';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-sec-crypto')?.available.includes(id)??false;
 assert.equal(visible(["workshop-confirm-key-agreement-and-authenticate-the-other-station"]),false);
 assert.equal(visible(["workshop-distinguish-an-integrity-fingerprint-from-a-verified-edwards-curve-signature"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(challengeZeroKnowledgeCommitment).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-choose-a-fresh-challenge-and-keep-a-proof-from-revealing-the-secret";
 const trials=[[[["run"],"前に使った返事が通った"],[["gate:new","run"],"前に使った返事が通った"],[["rule:bound","run"],"いまの問いの返事が来るまで閉じている"],[["reply:new","run"],"扉の動き 通れた"]],[[["run"],"選んだ色が見えた"],[["record:fixed","run"],"封の中の色までは分からない"],[["open:gold","run"],"先に預けた印と色が合わない"],[["mark:gold","run"],"先に預けた印と同じ色だった"]]];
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
