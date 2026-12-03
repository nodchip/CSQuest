import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {symmetricRoundsAndStandards} from '../src/workshop-compare-symmetric-round-structure-and-choose-a-current-standard.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=symmetricRoundsAndStandards;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["入力と出力の単純な線形関係を避ける","一部の変化が別の場所にも影響するようにする","結果を鍵に依存させる"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["線形な関係が偶然より成り立ちやすい偏りがないか","入力の差によって出力の差が特定の形に偏るか","歴史上のDESは鍵が短い。AES は別の構造で現用の標準に使われる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-compare-symmetric-round-structure-and-choose-a-current-standard';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-sec-crypto')?.available.includes(id)??false;
 assert.equal(visible(["workshop-match-cryptographic-protection-to-letters-payments-pairing-and-ballots"]),false);
 assert.equal(visible(["workshop-replace-a-lost-key-and-keep-the-scope-of-old-record-verification"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(symmetricRoundsAndStandards).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-compare-symmetric-round-structure-and-choose-a-current-standard";
 const trials=[[[["run"],"二枚目に変化が届いたか 同じまま"],[["rule:mix","run"],"二枚目に変化が届いたか 変わった"],[["rule:key","run"],"一枚目だけ違う札を変えた結果 0、0"]],[[["run"],"片寄るかを別の係も"],[["record:old","run"],"歴史の展示"],[["record:checked","run"],"対象の手紙に合う方法"]]];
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
