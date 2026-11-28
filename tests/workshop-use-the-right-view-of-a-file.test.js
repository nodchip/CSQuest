import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopUseTheRightViewOfAFileTrials} from '../src/workshop-use-the-right-view-of-a-file.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopUseTheRightViewOfAFileTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.mapping.run([trials.mapping.answer].flat()).plot.rows.map(r=>r[0]),["対応づけるファイル","開始位置と長さ","読み書きの種類"]);
 assert.deepEqual(trials.observable.run([trials.observable.answer].flat()).plot.rows.map(r=>r[1]),["ABCD","AXYD","OSError"]);
 assert.deepEqual(trials.special.run([trials.special.answer].flat()).plot.rows.map(r=>r[0]),["Linuxのprocfs","Linuxのsysfs","Linuxのtmpfs","永続的なファイルシステム"]);
 assert.deepEqual(trials.requirements.run([trials.requirements.answer].flat()).plot.rows.map(r=>r[0]),["大きい台帳の一部を頻繁に読む","一時の中間結果を共有する","次回も使う結果を残す"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-use-the-right-view-of-a-file';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='make-the-archive-reliable')?.available.includes(id)??false;
 assert.equal(visible(["workshop-open-different-shelves-through-one-place"]),false);
 assert.equal(visible(["workshop-save-an-older-version-in-a-separate-place"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopUseTheRightViewOfAFileTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
