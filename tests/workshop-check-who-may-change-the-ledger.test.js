import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopCheckWhoMayChangeTheLedgerTrials} from '../src/workshop-check-who-may-change-the-ledger.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopCheckWhoMayChangeTheLedgerTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2,1,0]);
 assert.deepEqual(trials.surface.run([trials.surface.answer].flat()).plot.rows.map(r=>r[1]),["ファイルを開く依頼","権限の大きいサービスの依頼","ドライバが受けた仕事"]);
 assert.deepEqual(trials.grant.run([trials.grant.answer].flat()).plot.rows.map(r=>r[2]),["許可","拒否","拒否","許可"]);
 assert.deepEqual(trials.defenses.run([trials.defenses.answer].flat()).plot.rows.map(r=>r[0]),["許可のない利用者が別の人の台帳を要求","受け取った記録の形式や量に誤りがある","装置が割当て外の記憶に触れる","権限の変更が職場で起きた"]);
 assert.deepEqual(trials.evidence.run([trials.evidence.answer].flat()).plot.rows.map(r=>r[0]),["許可された利用者の通常作業","許可されていない役と誤った形式の依頼","役の変更と元に戻す操作"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-check-who-may-change-the-ledger';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='inside-the-operating-system')?.available.includes(id)??false;
 assert.equal(visible(["workshop-return-the-ledger-through-the-gate"]),false);
 assert.equal(visible(["workshop-measure-the-cost-of-crossing-the-gate"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopCheckWhoMayChangeTheLedgerTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-check-who-may-change-the-ledger";
 const trials=[[[["desk:tool","run"],"返事 この窓口では引き受けられません"],[["desk:store","run"],"返事 台帳の番が受け付けました"],[["job:setting","desk:master","run"],"返事 工房長が受け付けました"],[["job:tool","desk:tool","run"],"返事 道具係が受け付けました"]],[[["run"],"魔術師・記録庫 閉まる"],[["mage-scroll","courier-chest","run"],"配達人・物資庫 開く"]],[[["request:guest","run"],"返事 鍵が合いません"],[["request:count","run"],"返事 一度に書けるのは一枚から三枚まで"],[["request:outside","run"],"返事 道具が使う棚は持ち場の内側だけです"],[["request:ordinary","run"],"札の数 7枚"]],[[["try","run"],"物資庫の台帳 5枚"],[["grant","try","run"],"物資庫の台帳 6枚"],[["revoke","try","run"],"鍵の記録 リラが魔術師に貸した → リラが魔術師から返してもらった"]]];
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

test('extra keys fail the check and rejected applications leave the ledger intact',()=>{
 const id='workshop-check-who-may-change-the-ledger';
 const keys=['run','mage-scroll','courier-chest','mage-chest','run'];
 assert.equal(replayWorkshopExperiment(id,1,keys).done,false);
 assert.equal(replayWorkshopExperiment(id,1,[...keys,'mage-chest','run']).done,true);
 for(const request of ['guest','count','outside']){
  const view=replayWorkshopExperiment(id,2,['request:'+request,'run']);
  assert.equal(view.readings.at(-1)[1],'5枚');
 }
 const actions=['try','run','grant','try','run','revoke','try','run','try','run'];
 const completed=replayWorkshopExperiment(id,3,actions);
 assert.equal(completed.done,true);
 assert.equal(completed.readings[1][1],'6枚');
});
