import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {flagAfterParcelReady} from '../src/workshop-show-the-flag-after-the-parcel-is-ready.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=flagAfterParcelReady;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2,0]);
 assert.deepEqual(trials.publish.run([trials.publish.answer].flat()).plot.rows.map(r=>r[2]),["通知が来るまではまだ読まない","番号をAcquireで読む","対応する通知を読めたら、その値を読む","読んだ後に次のための確認を返す"]);
 assert.deepEqual(trials.order.run([trials.order.answer].flat()).plot.rows.map(r=>r[2]),["先に公開した値を読み取る順が成立する","その番号だけから、前の別の書込みの取得までは保証できない","新しい値の準備が終わったと考えない"]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["10,000回","0","30,007","AArch64ではstlrとldar"]);
 assert.deepEqual(trials.reuse.run([trials.reuse.answer].flat()).plot.rows.map(r=>r[2]),["番号でどの値を受け取ったか確認","受け取りが終わるまで上書きしない","二人の通知と異なる同期の方法を考える"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-show-the-flag-after-the-parcel-is-ready';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='choose-the-workshops-machines-under-real-limits')?.available.includes(id)??false;
 assert.equal(visible(["workshop-add-each-pair-without-touching-extra-slots"]),false);
 assert.equal(visible(["workshop-keep-the-ledger-while-just-one-worker-holds-it"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(flagAfterParcelReady).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-show-the-flag-after-the-parcel-is-ready";
 const trials=[[[["write","signal","poll","read","run"],"受け手が読んだ数 0"],[["strong","write","signal","poll","read","run"],"受け手が読んだ数 1"]],[[["run"],"今の荷はまだ読めない"],[["ticket:current","run"],"二番目の荷を読めるか 読める"]],[[["next","run"],"窓口にある荷の番号 1"],[["read","reply","next","run"],"窓口にある荷の番号 2、読み終えたという返事 届いた"]],[[["run"],"読取りと置き替えの順を守れた"],[["mode:quick","run"],"読まないうちに次の荷に替わった"],[["sent:new","mode:safe","run"],"いまの荷を読み終えたか 読み終えた"]]];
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
