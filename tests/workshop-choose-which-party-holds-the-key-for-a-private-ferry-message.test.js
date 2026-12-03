import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {ferrySecretAndPublicKeys} from '../src/workshop-choose-which-party-holds-the-key-for-a-private-ferry-message.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=ferrySecretAndPublicKeys;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["東と西があらかじめ同じ秘密を持つ","送る側が正規の受取人の公開鍵、受取人が対になる秘密鍵を持つ","西の公開鍵が登録簿の正規の鍵であることを確認"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["必要な相手だけが復号できる","確かに東のものだと分かった鍵と、署名や決められた受け渡しの手順を使う","文に入れる情報、外から見える宛先、保管期間も別に決める"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-choose-which-party-holds-the-key-for-a-private-ferry-message';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-sec-crypto')?.available.includes(id)??false;
 assert.equal(visible(["workshop-use-modular-arithmetic-and-compare-independent-events-and-matrix-mixing"]),false);
 assert.equal(visible(["workshop-compare-small-primes-and-curve-points-used-in-public-key-systems"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(ferrySecretAndPublicKeys).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-choose-which-party-holds-the-key-for-a-private-ferry-message";
 const trials=[[[["run"],"東と西だけが同じ鍵"],[["way:receiver","run"],"西だけが持つ対の鍵"],[["way:registry","run"],"西の鍵の印と合っている"]],[[["run"],"西だけが開ける封"],[["goal:sender","run"],"前に確かめた控えと照らし合わせる"],[["goal:minimum","run"],"封の外の宛先、残す期間"]]];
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
