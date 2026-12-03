import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopWhoseWorkMayWeShareTrials} from '../src/workshop-whose-work-may-we-share.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopWhoseWorkMayWeShareTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.subjects.run([trials.subjects.answer].flat()).plot.rows.map(r=>r[1]),["著作権","特許","商標","営業秘密"]);
 assert.deepEqual(trials.form.run([trials.form.answer].flat()).plot.rows.map(r=>r[0]),["同じ計算を説明した工房独自の文章やプログラム","説明した計算の手順だけ","新たに工夫した技術を実現する方法"]);
 assert.deepEqual(trials.identity.run([trials.identity.answer].flat()).plot.rows.map(r=>r[1]),["コードを利用・改変・配布できる条件","名称の利用や、公式の品であるとの誤解が起きないか","秘密にする約束と、受け取ってよい範囲","権利の対象の範囲と、利用に必要な許諾"]);
 assert.deepEqual(trials.release.run([trials.release.answer].flat()).plot.rows.map(r=>r[0]),["誰が権利を持つか","何をどこで使うか","ライセンスのどこまで許すか"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-whose-work-may-we-share';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='plan-and-share-the-workshop')?.available.includes(id)??false;
 assert.equal(visible(["workshop-design-the-shared-depot"]),false);
 assert.equal(visible(["workshop-three-systems-three-jobs"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopWhoseWorkMayWeShareTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-whose-work-may-we-share";
 const trials=[[[["run"],"その絵や説明を書いた人"],[["item:mechanism","run"],"水門を作った人と登録の帳面"],[["item:crest","run"],"印を届け出た店"],[["item:private","run"],"その作り方を預かる工房"]],[[["run"],"その用途で写せるか"],[["plan:own","run"],"元の表現を写していないか"],[["plan:mechanism","run"],"使う場所での扱い"]],[[["run"],"範囲に入る"],[["purpose:sell","run"],"今回について確かめる必要がある"],[["place:other","purpose:show","run"],"今回について確かめる必要がある"]],[[["run"],"どの品を入れたか"],[["record:owner","run"],"入れた品と問い合わせ先"],[["record:full","run"],"どの版をどの用途で使えるか見直せる"]]];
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
