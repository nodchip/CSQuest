import test from 'node:test';
import assert from 'node:assert/strict';
import {whereEachWorkpieceLives} from '../src/workshop-choose-where-each-workpiece-lives.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=whereEachWorkpieceLives;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2,1]);
 assert.deepEqual(trials.areas.run([trials.areas.answer].flat()).plot.rows.map(r=>r[1]),["コード領域","静的なデータ領域","スタックやレジスタ","仕事の途中で場所を取る置き場"]);
 assert.deepEqual(trials.object.run([trials.object.answer].flat()).plot.rows.map(r=>r[2]),[".text",".rdata",".data",".bss"]);
 assert.deepEqual(trials.lifetime.run([trials.lifetime.answer].flat()).plot.rows.map(r=>r[2]),["仕事の間だけ使う札を読む","静的な寿命を持つようにする","確保できたことを確認し、所有する場所を決める","ファイルなどへ明示的に保存"]);
 assert.deepEqual(trials.confirm.run([trials.confirm.answer].flat()).plot.rows.map(r=>r[1]),["main、rules、fixed_count、zero_countの配置","静的な値7と定数表20を足し、確保した領域に27","同じコードでもビルドやOSで番地が変わることがある"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-choose-where-each-workpiece-lives';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='see-how-the-workshop-runs-its-instructions')?.available.includes(id)??false;
 assert.equal(visible(["workshop-keep-the-way-back-from-two-calls"]),false);
 assert.equal(visible(["workshop-answer-the-bell-and-resume-the-work"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(whereEachWorkpieceLives).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
