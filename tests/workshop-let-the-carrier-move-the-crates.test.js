import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {carrierMoveCrates} from '../src/workshop-let-the-carrier-move-the-crates.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=carrierMoveCrates;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2,0]);
 assert.deepEqual(trials.request.run([trials.request.answer].flat()).plot.rows.map(r=>r[2]),["使う装置とデータの場所","バイト数が許可された範囲に入るか","設定と装置の役割が一致するか","完了まで、同じ領域を上書きしない"]);
 assert.deepEqual(trials.time.run([trials.time.answer].flat()).plot.rows.map(r=>r[1]),["転送の指示を受け取る","ABを送り先に書く","道を別の要求が使うまで待つ","CDを送り先に書く","完了を示す"]);
 assert.deepEqual(trials.check.run([trials.check.answer].flat()).plot.rows.map(r=>r[2]),["ABCD","変更なし","変更なし"]);
 assert.deepEqual(trials.compare.run([trials.compare.answer].flat()).plot.rows.map(r=>r[2]),["ABCDの転送。XとYは後で進める","ABCDの転送と、CPUの独立した計算X・Y","準備、競合、終了後に読む前の同期も調べる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-let-the-carrier-move-the-crates';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='connect-the-workshops-devices-without-losing-work')?.available.includes(id)??false;
 assert.equal(visible(["workshop-choose-the-right-road-for-each-device"]),false);
 assert.equal(visible(["workshop-give-every-cart-a-turn-at-the-crossing"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(carrierMoveCrates).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-let-the-carrier-move-the-crates";
 const trials=[[[["run"],"送り先の棚 ABCD"],[["length:5","run"],"送り先の棚 ・・・・"],[["length:4","direction:wrong","run"],"この向きと枚数では受け付けられない"]],[[["order","read","run"],"終わりの知らせ まだ確認していない"],[["other","run"],"いま棚にある札 AB・・"],[["block","run"],"運んでいる刻 3、いま棚にある札 AB・・"],[["other","read","run"],"いま棚にある札 ABCD"]],[[["run"],"送り先の棚 ABCD"],[["permit:some","run"],"送り先の棚 ABCX"],[["permit:more","run"],"送り先の棚 ・・・X"],[["permit:back","run"],"決めた向きと範囲を守るため運ばなかった"]],[[["run"],"係が五刻までに終えた別の仕事 まだ手を付けていない"],[["who:carrier","run"],"札の数え直し、別の荷の控え"]]];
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
