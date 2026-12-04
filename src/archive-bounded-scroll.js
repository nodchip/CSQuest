import {boundedWordTrace} from './linear-bounded.js';
import {contextGrammarRules,grammarApply} from './context-grammar.js';

export const boundedCheckCards=[
 'まず a、b、c の順にまとまって並んでいるか確認する',
 '未処理の a、b、c を一つずつ X、Y、Z に変え、また左から調べる',
 '組を作れない印が余れば拒否し、すべて印を付け終えたら通す',
 'b が足りなければ、右端の外に新しい b を書き足して通す',
];
const firstRewrites=[{rule:0,position:0},{rule:1,position:1},{rule:2,position:3},{rule:3,position:1}];
const lastRewrites=[{rule:3,position:1},{rule:4,position:2},{rule:5,position:3},{rule:6,position:4}];
export const boundedRewriteCards=firstRewrites.map(({rule,position})=>{
 const [before,after]=contextGrammarRules[rule];
 return String(position+1)+' 文字目から '+before+' → '+after;
});
export const boundedCompareCards=[
 '門に aabbcc を入れると通る。文法でも aabbcc を作れる',
 'aabbc は、門を通れず、この文法でも作れない',
 '空の列は門を通れる。この文法では長さを減らせない',
 '作る途中で巻物を短くしない決まりは、S に何も置かない道を足すだけで守れる',
];
export const boundedSearchCards=[
 '帯のマス数は初めに決まる。長い入力なら使えるマスも増える',
 '帯の内容、読み書き位置、機械の状態の三つが同じなら、そこからできることも同じ',
 '文法の書き換えで目標より長くなった列は、どの規則でも短くできないので外せる',
 '使える帯のマスが有限なら、機械が同じ組に戻ることはない',
];

const exact=(choice,expected)=>choice.length===expected.length&&expected.every(i=>choice.includes(i));
const named=word=>word||'空の列';
const verdict=value=>value?'通る':'通らない';

export function runBoundedMark(choice){
 const word='aabbcc',marking=boundedWordTrace(word),short=boundedWordTrace('aabbc');
 return {ok:exact(choice,[0,1,2]),lines:[
  word+' は帯の '+word.length+' マスを使います。',
  ...marking.marked.map(step=>String(step.position+1)+' 文字目に印を付けると '+step.tape+'。'),
  'aabbc は '+short.tape.join('')+' まで進み、対応する c が足りずに通りません。',
  'abcabc は色ごとにまとまっていないため、印を付ける前に拒否します。',
 ]};
}

export function runBoundedRewrite(choice){
 if(!choice.length)return {ok:false,lines:['書き換え札を左から順に選びましょう。']};
 const ok=choice.length===3&&choice.every((value,index)=>value===index);
 const moves=choice.map(index=>firstRewrites[index]);
 if(ok)moves.push(...lastRewrites);
 const lines=[];
 let word='S';
 for(const {rule,position} of moves){
  const [before]=contextGrammarRules[rule];
  if(word.slice(position,position+before.length)!==before){
   lines.push(word+' の '+String(position+1)+' 文字目からは '+before+' が見つかりません。');
   return {ok:false,lines};
  }
  const next=grammarApply(word,rule,position);
  lines.push(word+' → '+next+'（'+word.length+' → '+next.length+' 文字）。');
  word=next;
 }
 return {ok,lines};
}

// Each rule preserves or increases length, so only reachable strings up to the target length matter.
export function findThreeColorDerivation(target){
 if(target.length>12)throw new RangeError('12文字までの巻物を調べられます。');
 if(target.length===0)return {found:false,visited:0};
 const queue=['S'],seen=new Set(queue);
 for(let index=0;index<queue.length;index++){
  const word=queue[index];
  if(word===target)return {found:true,visited:index+1};
  for(const [rule,[before,after]] of contextGrammarRules.entries()){
   if(word.length+after.length-before.length>target.length)continue;
   for(let position=word.indexOf(before);position!==-1;position=word.indexOf(before,position+1)){
    const next=grammarApply(word,rule,position);
    if(!seen.has(next)){seen.add(next);queue.push(next);}
   }
  }
 }
 return {found:false,visited:queue.length};
}

export function runBoundedCompare(choice){
 return {ok:exact(choice,[0,1,2]),lines:[
  ...['','aabbcc','aabbc','abcabc','abc'].map(word=>named(word)+'は門で'+verdict(boundedWordTrace(word).phase==='accept')+
   '。文法では'+(findThreeColorDerivation(word).found?'作れる。':'作れない。')),
  'この文法で S を空にする規則を使うなら、右辺に現れない新しい開始記号を用意する必要があります。',
 ]};
}

export function runBoundedSearch(choice){
 const accepted=findThreeColorDerivation('aabbcc'),rejected=findThreeColorDerivation('ababcc');
 return {ok:exact(choice,[0,1,2]),lines:[
  '文法の探索で aabbcc は '+accepted.visited+' 個の列を調べ、作れました。',
  'ababcc は長さ6以下の '+rejected.visited+' 個の到達可能な列を調べても作れません。',
  '帯の機械では、状態と読み書き位置と帯の内容を一組として記録できます。',
  '途中に分かれ道があっても、新しい組だけをたどれば有限回で終わります。どれかの道で受理に着けば通ります。',
 ]};
}
