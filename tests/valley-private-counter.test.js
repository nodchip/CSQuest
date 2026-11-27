import test from 'node:test';
import assert from 'node:assert/strict';
import {valleyPrivateCounterTrials} from '../src/valley-private-counter.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {valleyQuestGroups} from '../src/valley-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=valleyPrivateCounterTrials;
 assert.deepEqual(Object.values(trials).map(trial=>trial.answer),[0,1,[0,1,2,3],2]);
 for(let mask=0;mask<32;mask++){
  const selected=Array.from({length:5},(_,index)=>index).filter(index=>mask&(1<<index));
  assert.equal(trials.controls.run(selected).ok,mask===15);
 }
 const settings=trials.controls.run([0,1,2,3]).plot.rows.map(row=>row[1]);
 assert.deepEqual(settings,['決められた条件の値だけに使う','係が用意した二種類に限る','番号の条件を満たさなければ確認へ','必要な項目の読取りだけ']);
 assert.equal(trials.controls.run([0,1,2,3,4]).plot.rows.at(-1)[1],'この設定では読める範囲を絞れていない');
 assert.match(trials.identify.run([1]).lines[0],/対応表/);
 assert.match(trials.ethics.run([2]).lines[0],/訂正/);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='valley-private-counter';
 const visible=done=>unlockedQuestGroups(valleyQuestGroups(done,true),questGroupPlans.valley,done).find(group=>group.id==='private-counter')?.available.includes(id)??false;
 assert.equal(visible(["valley-remote-queries"]),false);
 assert.equal(visible(["valley-remote-queries","valley-agreed-ledgers"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(valleyPrivateCounterTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
