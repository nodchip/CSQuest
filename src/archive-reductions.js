import {reductionCases,reductionTrace} from './emptiness-reduction.js';
import {riceProperties} from './rice-theorem.js';

export function reducedGateTrial(program,word,steps,mode='full'){
 if(word!=='0')return 'reject';
 const stop=reductionCases[program].haltAt;
 const boundedSteps=Math.min(steps,stop??Infinity,mode==='cutoff'?2:Infinity);
 return reductionTrace(mode,program,'0',boundedSteps).status;
}

const knownLanguage=program=>reductionCases[program].haltAt===null?'通れる巻物なし':'{0}';
const statusText={accept:'受理',reject:'拒否',running:'まだ実行中'};

export const reductionBuildCards=[
 '新しい門に 0 以外が来たら、その場で拒否する',
 '0 が来たら、元の手順を固定した入力で模倣する',
 '元の手順が、受理でも拒否でも、停止した時点で 0 を受理する',
 '2手で止まらなければ、元の手順を打ち切り、0 を拒否する',
];
export const reductionDirectionCards=[
 '元の手順と入力の記述から、元の停止を待たずに門の記述を作る',
 '元の停止を確認してから門の記述を作り始める',
 '空か調べる判定器が「空」と答えれば、元の手順は止まらないと答える',
 '空か調べる判定器が「空ではない」と答えれば、元の手順は止まると答える',
];
export const reductionEquivalenceCards=[
 'もう一つの門には、すべての巻物を拒否する手順を使う',
 'もう一つの門には、すべての巻物を受理する手順を使う',
 '二つが同じ集合を受理するなら、元の門は何も受理しない',
 '受理する集合が同じなら、同じ入力に対する手数も必ず同じになる',
];
export const reductionProblemCards=[
 '停止問題は、与えられた機械がその入力で止まるかを問う',
 '受理問題は、与えられた機械がその入力を受理するかを問う',
 '部屋の数が決まった二つの門でも、同じ巻物を通すかを必ず答える方法はない',
 '帯を読み書きするどんな門にも、通る巻物があるか、別の門と同じ巻物を通すかを必ず答える方法はない',
];
export const reductionRiceCards=[
 '受理する集合が同じなら、手順の書き方が違っても性質の答えは同じである必要がある',
 '性質を持つ言語と、持たない言語が、どちらも存在する必要がある',
 '元の手順の停止後だけ、空の集合と答えが違う言語を受理する機械に切り替える',
 '門の状態の数についても、Rice の定理を使えば決定不能といえる',
];

const exact=(choice,expected)=>choice.length===expected.length&&expected.every(i=>choice.includes(i));

export function runReductionBuild(choice){
 const mode=choice.includes(3)?'cutoff':'full';
 if(mode==='full'&&!exact(choice,[0,1,2]))return {ok:false,lines:['0 以外、0 が来たとき、元の手順が停止したときの規則をそろえましょう。']};
 return {ok:exact(choice,[0,1,2]),lines:[
  '新しい門に 1 を入れると'+statusText[reducedGateTrial('late','1',5,mode)]+'。0 だけが模倣を開始します。',
  '元が5手で止まる例で、2手目の 0 は'+statusText[reducedGateTrial('late','0',2,mode)]+'。',
  mode==='full'?'5手目の 0 は'+statusText[reducedGateTrial('late','0',5)]+'。元が停止すると 0 を受理します。':
   '2手で打ち切ると、あとで停止する元の手順でも 0 を拒否してしまいます。',
  '止まらない例では、0 でも模倣が続き、この門が受理する巻物はありません。',
 ]};
}

export function runReductionDirection(choice){
 return {ok:exact(choice,[0,2,3]),lines:[
  '門の手順に、元の手順と固定した入力を書き込みます。この作業は元の手順を実行せずに終えられます。',
  '元が停止する例で新しい門を通る巻物は '+knownLanguage('late')+'。空か尋ねると「空ではない」です。',
  '元が停止しない例で新しい門を通る巻物は '+knownLanguage('loop')+'。「空」です。',
  '空か調べる判定器があれば、その答えを逆にして元の停止を判定できます。',
 ]};
}

export function runReductionEquivalence(choice){
 const peer=choice.includes(1)?'すべての列':knownLanguage('loop');
 return {ok:exact(choice,[0,2]),lines:[
  '比較の相手が受理する集合は '+peer+'。',
  ...['late','loop'].map(program=>{
   const gate=knownLanguage(program);
   return '新しい門が受理する集合は '+gate+'。相手の門を通る巻物と'+(gate===peer?'等しい。':'異なる。');
  }),
  'どの門でも、この比較が判定できれば、何も受理しない門かどうかも判定できます。',
 ]};
}

export function runReductionProblems(choice){
 return {ok:exact(choice,[0,1,3]),lines:[
  '停止は「止まるか」、受理は「受け入れるか」。拒否して止まる手順では二つの答えが違います。',
  '元の手順が停止したら受理させると、停止問題を受理問題に移せます。',
  '帯を自由に読み書きする門では、一つも通る巻物がないか、二つの門が同じ巻物を通すかを、どの場合にも答えられる方法はありません。',
  '部屋の数が決まっている二つの門なら、今いる部屋の組をたどって、片方だけが通れる場合があるか調べられます。',
 ]};
}

export function runReductionRice(choice){
 return {ok:exact(choice,[0,1,2]),lines:[
  riceProperties.zero.name+'性質は、通れる巻物が一つもない場合には当てはまらず、0 だけが通る場合には当てはまります。',
  riceProperties.empty.name+'性質では、同じ二つの集合で答えが逆になります。',
  '作る門は、元が停止しなければ何も受理しません。停止したら、空の集合と答えが違う機械の手順に進みます。',
  'その性質を判定できれば、新しい門の答えを、空の集合での答えと比べて元の停止が分かります。',
  'どの通し方にも当てはまる条件なら、門の動きを調べずに答えられます。',
  riceProperties.states.name+'は、同じ印を通すまま変えられるので、ここで確かめている条件には当てはまりません。',
 ]};
}
