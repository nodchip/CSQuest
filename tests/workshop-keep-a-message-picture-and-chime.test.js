import test from 'node:test';
import assert from 'node:assert/strict';
import {messagePictureAndChime} from '../src/workshop-keep-a-message-picture-and-chime.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=messagePictureAndChime;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[2,0,1,2]);
 assert.deepEqual(trials.text.run([trials.text.answer].flat()).plot.rows.map(r=>r[2]),["41","E7 81 AF","41 E7 81 AF（4バイト）"]);
 assert.deepEqual(trials.image.run([trials.image.answer].flat()).plot.rows.map(r=>r[2]),["FF 00 00","00 FF 00","00 00 FF","FF FF FF"]);
 assert.deepEqual(trials.sound.run([trials.sound.answer].flat()).plot.rows.map(r=>r[2]),["00 00","00 04","00 FC","00 00"]);
 assert.deepEqual(trials.identify.run([trials.identify.answer].flat()).plot.rows.map(r=>r[1]),["UTF-8","幅2、高さ2、1画素3バイトのPPM","PCM、単一チャンネル、8000 Hz、符号付き16ビット"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-keep-a-message-picture-and-chime';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='read-the-codes-inside-the-workshop')?.available.includes(id)??false;
 assert.equal(visible(["workshop-keep-small-and-large-readings"]),false);
 assert.equal(visible(["workshop-move-a-value-without-changing-it"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(messagePictureAndChime).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
