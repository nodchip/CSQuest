import test from 'node:test';
import assert from 'node:assert/strict';
import {checkNewEntrance,newEntrances,validNewEntranceDrafts} from '../src/new-entrances.js';
import {runArchiveAlgorithmTrial} from '../src/archive-algorithm-trial.js';
import {traversalOrder} from '../src/tree-traversal.js';

test('searches find the same records and expose different comparison counts',()=>{
 const compared=runArchiveAlgorithmTrial([0,2]);
 assert.equal(compared.ok,true);
 assert.deepEqual(compared.lines.map(line=>line.slice(line.indexOf('番号'))),[
  '番号 60：見つかった。比較 6回。','番号 25：見つからない。比較 7回。','番号 10：見つかった。比較 1回。',
  '番号 60：見つかった。比較 2回。','番号 25：見つからない。比較 3回。','番号 10：見つかった。比較 3回。',
 ]);
 assert.equal(runArchiveAlgorithmTrial([0]).ok,false);
 assert.equal(runArchiveAlgorithmTrial([0,1,2]).ok,false);
 assert.match(runArchiveAlgorithmTrial([1]).lines[0],/番号60を見つけられません/);
});

test('the lesson distinguishes search, stable sorting, tree order, and graph visits',()=>{
 const id='archive-algorithm-choice',answers=[[0],[0,2],[1],[2],[0],[1],[2],[0]];
 const wrong=[[1],[0,1],[0],[1],[1],[2],[1],[1]];
 for(const [index,answer] of answers.entries()){
  assert.equal(checkNewEntrance(id,index,answer),true,index);
  assert.equal(checkNewEntrance(id,index,wrong[index]),false,index);
 }
 const tree={root:'Ａ',nodes:{Ａ:['Ｂ','Ｃ'],Ｂ:['Ｄ',null],Ｃ:[null,null],Ｄ:[null,null]}};
 assert.equal(newEntrances[id].scenarios[5].choices[1],traversalOrder(tree,'post').join('、'));
 assert.equal(validNewEntranceDrafts({[id]:answers.slice(0,1)},{[id]:[2]}),true);
});
