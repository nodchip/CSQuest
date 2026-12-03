import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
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

test('trial results determine advancement',()=>{
 const id="workshop-use-the-right-view-of-a-file";
 const trials=[[[["run"],"返事 節の途中からは開けない"],[["start:boundary","run"],"開いて読めた印 木麦蜜薪"]],[[["write","run"],"手元の頁 木茶塩薪、原本 木麦蜜薪"],[["shared","write","flush","run"],"手元の頁 木茶塩薪、原本 木茶塩薪"]],[[["run"],"読めたこと 織り場が作業中"],[["place:devices","run"],"読めたこと 道具が二つある"],[["place:bench","run"],"読めたこと 作業中の目印"]],[[["run"],"明日読めるか 読めない"],[["keep:archive","run"],"明日読めるか 読める"]]];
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
