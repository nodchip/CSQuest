import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {accessibleControlFeedback} from '../src/workshop-make-an-error-and-its-recovery-visible-without-relying-on-color.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=accessibleControlFeedback;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.sameTask.run([trials.sameTask.answer].flat()).plot.rows.map(r=>r[2]),["選んだ道具と決定が分かる","焦点が見え、同じ道具を選べる","今の道具と次の操作が分かる"]);
 assert.deepEqual(trials.repair.run([trials.repair.answer].flat()).plot.rows.map(r=>r[2]),["どの項目が未確認か、何を直すか","更新された状態を読み上げでも伝える","前の入力を確認して迷わず直す"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-make-an-error-and-its-recovery-visible-without-relying-on-color';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-interaction')?.available.includes(id)??false;
 assert.equal(visible(["workshop-open-a-confirmation-window-and-return-to-the-tool-that-opened-it"]),false);
 assert.equal(visible(["workshop-make-a-list-of-commands-easy-to-select-with-different-pointing-devices"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(accessibleControlFeedback).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-make-an-error-and-its-recovery-visible-without-relying-on-color";
 const trials=[[[["pointer","run"],"決まった道具 灯り"],[["key","run"],"決まった道具 灯り"],[["named","listen","run"],"読み上げに渡す言葉 灯り、選択済み"]],[[["submit","run"],"案内 赤い枠だけ"],[["select","explain","submit","run"],"案内 置き場所を選んでください"],[["place","submit","run"],"届けた控え 灯りを舞台袖へ"]]];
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
