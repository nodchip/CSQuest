import {styleCases,styleCaseResult} from './style-scroll.js';

export const archiveStyleCards=[
 '名前を stone_count にする',
 '返す行を、繰り返しの外に置く（空白４つ）',
 '「いちばん重い石の重さを返し、空なら０を返す」と書く',
 '名前を total_weight_kg にする',
 '返す行を、繰り返しの中に置く（空白８つ）',
 '「石の重さをすべて足し、空なら０を返す」と書く',
];

export function runArchiveStyleTrial(cards){
 if([[0,3],[1,4],[2,5]].some(([a,b])=>cards.includes(a)===cards.includes(b))){
  return {ok:false,lines:['名前・コメント・返す行の位置を一つずつ選びましょう。']};
 }
 const spec={name:'sum',comment:'sum',placement:'after'};
 const edited={name:cards.includes(3)?'sum':'count',comment:cards.includes(5)?'sum':'max',placement:cards.includes(1)?'after':'early'};
 const explain=value=>value===null?'数値を返さない（Python では None）':`${value} kg`;
 const lines=[
  `名前は${edited.name==='sum'?'合計重量（kg）':'石の個数'}を表します。`,
  `返す行は繰り返しの${edited.placement==='after'?'外':'中'}にあります。`,
 ];
 for(const [id,{name}] of Object.entries(styleCases)){
  const result=styleCaseResult(edited,id),expected=styleCaseResult(spec,id).actual;
  lines.push(`${name}。仕様は ${explain(expected)}、動作は ${explain(result.actual)}。コメントと動作は${result.commentMatch?'一致':'不一致'}。`);
 }
 return {ok:edited.name===spec.name&&edited.comment===spec.comment&&edited.placement===spec.placement,lines};
}
