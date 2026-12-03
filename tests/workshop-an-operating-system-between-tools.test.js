import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopAnOperatingSystemBetweenToolsTrials} from '../src/workshop-an-operating-system-between-tools.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopAnOperatingSystemBetweenToolsTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,2,0,1]);
 assert.deepEqual(trials.shared.run([trials.shared.answer].flat()).plot.rows.map(r=>r[0]),["灯油の記録を読む","旅人の注文を整理する","作業の完了を札に出す"]);
 assert.deepEqual(trials.functions.run([trials.functions.answer].flat()).plot.rows.map(r=>r[0]),["新しい道具を動かす","人の操作を受け取る","異なる装置へ読み書きする","電源を切っても使う記録を持つ"]);
 assert.deepEqual(trials.processes.run([trials.processes.answer].flat()).plot.rows.map(r=>r[2]),["ファイルに灯油4を記録","保存済みのファイルは残った","同じファイルを開き、灯油4を得て標準出力に返す"]);
 assert.deepEqual(trials.boundaries.run([trials.boundaries.answer].flat()).plot.rows.map(r=>r[1]),["アプリ","OS","OSとアプリの両方","OSの窓口と装置の担当"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-an-operating-system-between-tools';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='tools-under-one-operating-system')?.available.includes(id)??false;
 assert.equal(visible(["workshop-share-with-the-right-terms"]),false);
 assert.equal(visible(["workshop-read-the-incident-before-naming-it"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopAnOperatingSystemBetweenToolsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-an-operating-system-between-tools";
 const trials=[[[["oil","run"],"帳面の道具 1拍"],[["order","run"],"注文の道具 1拍"]],[[["write","run"],"先に注文札を窓口へ届けよう"],[["hand","write","run"],"返事の札 受け取りました"]],[[["start","stop","read","run"],"注文の道具が読んだ数 記録なし"],[["start","save","stop","read","run"],"注文の道具が読んだ数 4"]],[[["run"],"帳面にある数 4"],[["shelf:second","run"],"帳面にある数 4"],[["permit:deny","run"],"帳面を開けない"]]];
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
