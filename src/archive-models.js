import {findThreeColorDerivation} from './archive-bounded-scroll.js';
import {listedGrammarTrace} from './archive-list-scrolls.js';
import {hierarchyClasses,hierarchyExamples,hierarchyMembership,languageTrace} from './language-stacks.js';
import {boundedWordTrace} from './linear-bounded.js';
import {simulateScroll} from './universal-scroll.js';

export const modelMemoryCards=[
 '有限オートマトンは、現在の状態を覚えて入力を読み進める',
 'プッシュダウンオートマトンは、山札の一番上に札を積み、一番上の札を取れる',
 '線形拘束オートマトンには、どの入力でも同じ数のマスしかない',
 '線形拘束オートマトンは、入力の長さに応じた帯の範囲で読み書きできる',
 'チューリング機械は、実行中に必要になった空きマスにも読み書きできる',
];
export const modelRegularCards=[
 'a を読むたびに受理状態に残る。b を読むと拒否する状態に移る',
 '規則 A → aA と A → ε なら、a だけからなる列と空の列を作れる',
 'いったん拒否する状態に移っても、次に a が来れば受理する',
 'A → aA を繰り返すとき、a の前に非終端記号 A を移す必要がある',
];
export const modelTapeCards=[
 'aabb は a で山札に積み、b で取り出すと、最後に山札が空になる',
 'aabbc は、三色のうち一色が足りなくても通る',
 'S → aSb と S → ε なら、同じ数の a と b がこの順で続く列を作れる',
 '三色の帯は、入力のマスに印を書き替えて aabbcc を照合する',
];
export const modelHaltingCards=[
 '一手で止まる手順は、止まったところで受理する',
 '一手の試行で止まらなかった手順は、必ず無限に動く',
 '止まるところをまだ見ていなければ、試行の外では模倣を続けられる',
 '０型文法では、補助記号を消して途中の列を短くする規則も使える',
];
export const modelInclusionCards=[
 '同じ数の a と b を順に並べる言語は、山札で扱える。固定個数の状態では足りない',
 '三色を同じ数ずつ並べる言語は、入力と同じ長さの帯で扱える。文脈自由言語の範囲を超える',
 '止まる機械と入力の組は、実際に止まるまで模倣すれば認識できる',
 'より多くの種類の言語を扱える機械は、簡単な言語を扱えなくなる',
 '停止する機械と入力の組全体を、どの入力でも停止する機械で判定することはできない',
];

export function traceOnlyA(word){
 let state='A';
 const states=[state];
 for(const letter of word){
  if(letter!=='a')state='D';
  states.push(state);
 }
 return {accepted:state==='A',states};
}

const exact=(choice,expected)=>choice.length===expected.length&&expected.every(i=>choice.includes(i));
const named=word=>word||'空の列';
const verdict=accepted=>accepted?'通る':'通らない';

export function runModelsMemory(choice){
 return {ok:exact(choice,[0,1,3,4]),lines:[
  '有限オートマトンは固定個数の状態を使い、入力は書き替えません。',
  '山札は深さが増えても、次に取り出せるのは一番上の札です。',
  '帯の機械は、ヘッドを左右に動かしてマスを読み書きします。線形拘束の場合、使えるマスの数は入力の長さに比例します。',
  'この制限を外したチューリング機械は、もとの帯の外のマスにも届きます。',
 ]};
}

export function runModelsRegular(choice){
 return {ok:exact(choice,[0,1]),lines:[
  ...['','aaa','aba','b'].map(word=>{
   const trace=traceOnlyA(word);
   return named(word)+'は '+trace.states.join(' → ')+' となり、'+verdict(trace.accepted)+'。';
  }),
  '文法は A → aA で a を増やして、A → ε で終えます。aaa の導出は A → aA → aaA → aaaA → aaa。',
  '文法には b を作る規則がなく、機械は b を読んだあとに受理状態へ戻りません。',
 ]};
}

export function runModelsTape(choice){
 const pairs=[[2,2],[2,1]];
 const lines=pairs.map(([a,b])=>{
  const snapshots=Array.from({length:a+b+1},(_,step)=>languageTrace('stack',a,b,step));
  const final=snapshots.at(-1);
  return final.text+' の山札の深さは '+snapshots.map(step=>step.count).join(' → ')+'。'+verdict(final.outcome==='accept')+'。';
 });
 lines.push('S → aSb を二回使い、S → ε で終えると aabb。aab は a と b の個数が違うので作れません。');
 for(const word of ['aabbcc','aabbc']){
  const trial=boundedWordTrace(word);
  lines.push(word+' は帯が '+trial.marked.map(step=>step.tape).join(' → ')+' と変わり、'+verdict(trial.phase==='accept')+
   '。三色の文法では'+(findThreeColorDerivation(word).found?'作れる。':'作れない。'));
 }
 return {ok:exact(choice,[0,2,3]),lines};
}

export function runModelsHalting(choice){
 const first=simulateScroll('single','01',1),slow=simulateScroll('both','01',1);
 const longer=simulateScroll('both','01',2),cycle=simulateScroll('loop','01',1);
 return {ok:exact(choice,[0,2,3]),lines:[
  '左だけ反転する手順は、01 を '+first.tape.join('')+' にして一手で停止しました。停止する組として受理します。',
  '両方を反転する手順は一手ではまだ'+(slow.status==='running'?'実行中':'停止')+'。二手で '+longer.tape.join('')+' にして停止しました。',
  '変えずに同じ場所を読む手順は'+(cycle.status==='cycle'?'帯・位置・状態が初めと同じになり、同じ動きを繰り返します。':'途中です。'),
  '０型文法の例では末尾が b の巻物を作れます。'+listedGrammarTrace('b').slice(3).join(' → ')+'。',
  '一般の０型文法でも、認識する機械の動きを書き換え規則で表せます。今回の小さな文法は、末尾の b などを調べるためのものです。',
 ]};
}

export function runModelsInclusion(choice){
 const classes=Object.keys(hierarchyClasses);
 const lines=Object.keys(hierarchyExamples).map(key=>{
  const names=classes.filter(category=>hierarchyMembership(key,category)).map(category=>hierarchyClasses[category]);
  const {name,reason}=hierarchyExamples[key];
  return name+'が属する範囲は '+names.join('・')+'。'+reason;
 });
 return {ok:exact(choice,[0,1,2,4]),lines};
}
