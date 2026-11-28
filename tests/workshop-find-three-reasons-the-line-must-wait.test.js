import test from 'node:test';
import assert from 'node:assert/strict';
import {lineMustWait} from '../src/workshop-find-three-reasons-the-line-must-wait.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=lineMustWait;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,2,0,1]);
 assert.deepEqual(trials.overlap.run([trials.overlap.answer].flat()).plot.rows.map(r=>r[2]),["20刻","8刻","毎刻一つの命令が終わる"]);
 assert.deepEqual(trials.data.run([trials.data.answer].flat()).plot.rows.map(r=>r[3]),["データはまだない","刻の終わりに結果がそろう","正しい読込み結果を使う"]);
 assert.deepEqual(trials.port.run([trials.port.answer].flat()).plot.rows.map(r=>r[2]),["この刻はデータの読込みに使う","一刻待たせるか、別ポートや別経路を持つ"]);
 assert.deepEqual(trials.branch.run([trials.branch.answer].flat()).plot.rows.map(r=>r[2]),["誤った経路の二つの若い命令を取り消す","記憶やレジスタを更新させない","刻4に正しい経路の命令を取得"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-find-three-reasons-the-line-must-wait';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='see-how-the-workshop-runs-its-instructions')?.available.includes(id)??false;
 assert.equal(visible(["workshop-sort-the-orders-by-how-they-run"]),false);
 assert.equal(visible(["workshop-keep-the-shared-count-correct"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(lineMustWait).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
