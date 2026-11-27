import test from 'node:test';
import assert from 'node:assert/strict';
import {findingNotesMarkup,findingTrials,studyNotes} from '../src/guide-study-findings.js';
import {checkNewEntrance,newEntrances} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';

const id='guide-study-findings';

test('複数の分類、テーマに合わない経験、記録をもとにした報告を判断する',()=>{
 assert.deepEqual(studyNotes.e.tags,['札で行き先が分かる','地図の橋を特定できない']);
 assert.match(findingTrials.coding.run([2,4]).lines[1],/札で行き先が分かる.*地図の橋を特定できない/);
 assert.equal(findingTrials.coding.run([4]).ok,false);
 assert.match(findingTrials.revise.run([2]).lines[0],/前に覚えた場所を使う.*橋を選ぶ手がかり/);
 assert.equal(findingTrials.revise.run([0]).ok,false);
 assert.equal(findingTrials.report.run([0]).ok,false);
 assert.equal(findingTrials.persona.run([2]).ok,false);
});

test('記録Ａ、Ｂをもとにテーマを考え、見直しには合わない記録も含める',()=>{
 const theme=findingNotesMarkup('hci-findings-theme');
 for(const note of [studyNotes.a,studyNotes.b])assert.ok(theme.includes(note.quote));
 assert.ok(!theme.includes(studyNotes.d.quote));
 const revised=findingNotesMarkup('hci-findings-revise');
 for(const note of Object.values(studyNotes))assert.ok(revised.includes(note.quote));
});

test('試行と進行の判定が一致し、試作品を比べた後に開く',()=>{
 const quest=newEntrances[id];
 for(const [index,trial] of Object.values(findingTrials).entries()){
  assert.match(quest.scenarios[index].operationTrial,/^hci-findings-/);
  for(const candidate of [[],[0],[1],[2],[3],[4],[2,4],[4,2],[2,2],[2,3,4]]){
   assert.equal(trial.run(candidate).ok,checkNewEntrance(id,index,candidate));
  }
 }
 const available=completed=>lateRegionQuestGroups('guide',completed,false).find(group=>group.quests.includes(id)).available;
 assert.deepEqual(available([]),['guide-sign-study']);
 assert.deepEqual(available(['guide-sign-study']),['guide-sign-study',id]);
});
