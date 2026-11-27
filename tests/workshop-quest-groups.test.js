import {test} from 'node:test';
import {strict as assert} from 'node:assert';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
test('工房の初回依頼を実行済み状態から数え、未開放を達成扱いにしない',()=>{
 const groups=workshopQuestGroups(['forest','branch','loop','workshop-steps','workshop-expressions','workshop-flower-trace','workshop-functions','workshop-two-dispensers','workshop-order-contract','workshop-gate-tests','workshop-build-counter','workshop-recursion-choice','workshop-pure-lists','workshop-function-seals'],false,true),all=groups.flatMap(g=>g.quests);
 assert.ok(all.length>=55);assert.equal(new Set(all).size,all.length);
 assert.equal(groups[0].quests.length,15);assert.equal(groups[0].complete,true);assert.equal(groups.every(g=>g.complete),false);
 assert.ok(workshopQuestGroups(all.filter(x=>x!=='workshop-opening'),true,true).every(g=>g.complete));
 assert.equal(workshopQuestGroups(all.filter(x=>x!=='workshop-opening'),true,false)[0].complete,false);
});
test('発展依頼はそれぞれ二件の達成後に開く',()=>{
 for(const [id,needs] of [
 ['workshop-sharingjourney-need',['workshop-sharingjourney-value','workshop-sharingjourney-name']],
 ['workshop-lambdajourney-compare',['workshop-lambdajourney-simple','workshop-lambdajourney-capture']],
 ['workshop-streamjourney-infinite',['workshop-streamjourney-eager','workshop-streamjourney-lazy']],
 ['workshop-closurejourney-compare',['workshop-closurejourney-first','workshop-closurejourney-second']],
 ['workshop-fiblantern-compare',['workshop-fiblantern-plain','workshop-fiblantern-memo']],
 ['workshop-instructions-revise',['workshop-instructions-name','workshop-instructions-comment']],
 ['workshop-recursion-repair',['workshop-recursion-sum','workshop-recursion-tree']],
 ['workshop-invariant-compare',['workshop-invariant-trace','workshop-invariant-proof']],
 ['workshop-debug-repair',['workshop-debug-trace','workshop-debug-breakpoint']],
 ['workshop-scrolltokens-compare',['workshop-scrolltokens-joined','workshop-scrolltokens-separate']],
 ['workshop-boxcollection-compare',['workshop-boxcollection-chain','workshop-boxcollection-cycle']],
 ['workshop-scopelight-compare',['workshop-scopelight-lexical','workshop-scopelight-dynamic']],
 ['workshop-refactor-migration',['workshop-refactor-structure','workshop-refactor-interface']]]){
 const has=done=>workshopQuestGroups(done,true,true).flatMap(g=>g.available).includes(id);
 assert.equal(has([needs[0]]),false,id);assert.equal(has(needs),true,id);}
});
