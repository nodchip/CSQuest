import {styleCases,styleCaseResult} from './style-scroll.js';

export const archiveStyleCards=[
 '欄の見出しを「石の個数」にする',
 '返す行を、繰り返しの外に置く（空白4つ）',
 '「いちばん重い石の重さを返し、空なら0を返す」と書く',
 '欄の見出しを「合計の重さ（kg）」にする',
 '返す行を、繰り返しの中に置く（空白8つ）',
 '「石の重さをすべて足し、空なら0を返す」と書く',
];

export function runArchiveStyleTrial(cards){
 if([[0,3],[1,4],[2,5]].some(([a,b])=>cards.includes(a)===cards.includes(b))){
  return {ok:false,lines:['3つの項目から、一つずつ選んでください。']};
 }
 const spec={name:'sum',comment:'sum',placement:'after'};
 const edited={name:cards.includes(3)?'sum':'count',comment:cards.includes(5)?'sum':'max',placement:cards.includes(1)?'after':'early'};
 const explain=value=>value===null?'重さを答えませんでした':`「${value} kg」と答えました`;
 const lines=[
  `結果の見出しは「${edited.name==='sum'?'合計の重さ（kg）':'石の個数'}」です。`,
  edited.placement==='after'?'すべての石を調べてから答えます。':'石を1個調べた時点で答えます。',
 ];
 for(const [id,{name}] of Object.entries(styleCases)){
  const result=styleCaseResult(edited,id),expected=styleCaseResult(spec,id).actual;
  lines.push(`${name}。道具は${explain(result.actual)}。${result.actual===expected?'':`このときの合計は${expected} kgです。`}${result.commentMatch?'':'手順書の説明を読むと、違う答えになります。'}`);
 }
 return {ok:edited.name===spec.name&&edited.comment===spec.comment&&edited.placement===spec.placement,lines};
}
