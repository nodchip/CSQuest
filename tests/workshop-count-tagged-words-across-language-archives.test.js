import test from 'node:test';
import assert from 'node:assert/strict';
import {CorpusArchiveLibrary} from '../src/workshop-count-tagged-words-across-language-archives.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=CorpusArchiveLibrary;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2,1]);
 assert.deepEqual(trials.sources.run([trials.sources.answer].flat()).plot.rows.map(r=>r[2]),["文法を比べる","翻訳器を比べる","分類器を評価する"]);
 assert.deepEqual(trials.tags.run([trials.tags.answer].flat()).plot.rows.map(r=>r[3]),["動詞 2,605","動詞 1,536、助動詞 1,484"]);
 assert.deepEqual(trials.features.run([trials.features.answer].flat()).plot.rows.map(r=>r[2]),["VerbForm 2,605、Tense 1,558","この試験分に記入例なし"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-count-tagged-words-across-language-archives';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='read-meaning-in-the-words-and-their-context')?.available.includes(id)??false;
 assert.equal(visible(["workshop-compare-two-ways-to-attach-the-telescope-in-a-sentence"]),false);
 assert.equal(visible(["workshop-read-who-did-what-and-what-a-messenger-only-intends"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(CorpusArchiveLibrary).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
