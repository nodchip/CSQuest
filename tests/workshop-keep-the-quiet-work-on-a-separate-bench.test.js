import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {quietWorkSeparateBench} from '../src/workshop-keep-the-quiet-work-on-a-separate-bench.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=quietWorkSeparateBench;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2]);
 assert.deepEqual(trials.layers.run([trials.layers.answer].flat()).plot.rows.map(r=>r[2]),["許可された範囲と結果が正しいか","別の作業とどの資源を共有するか","機器とOSの更新、使う設定"]);
 assert.deepEqual(trials.policy.run([trials.policy.answer].flat()).plot.rows.map(r=>r[3]),["8 ms","9 ms","11 ms","13 ms"]);
 assert.deepEqual(trials.evidence.run([trials.evidence.answer].flat()).plot.rows.map(r=>r[2]),["供給元の指針を読み直す","配置変更で共有が変わらないか見る","同じ負荷と同じ範囲で比較"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-keep-the-quiet-work-on-a-separate-bench';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='guard-the-workshops-calculating-machines')?.available.includes(id)??false;
 assert.equal(visible(["workshop-check-the-source-of-each-unpredictable-mark"]),false);
 assert.equal(visible(["workshop-measure-the-whole-record-before-moving-it"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(quietWorkSeparateBench).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-keep-the-quiet-work-on-a-separate-bench";
 const trials=[[[["run"],"隣の組と同じ作業台"],[["route:private","run"],"留め具を用意する棚 両方の台が共用"]],[[["run"],"九十五件が終わった刻 8"],[["bench:renewed","run"],"注文を預けられるか 条件がそろわない"],[["bench:ready","run"],"注文を預けられるか 預けられる"],[["bench:busy","run"],"九十五件が終わった刻 13"]],[[["run"],"約束を守れる"],[["event:move","run"],"割当て 共用"],[["event:busy","run"],"予定の時間 13"]]];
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
