export const complexityCases={
 linear:[{size:4,target:1,method:'linear'},{size:4,target:4,method:'linear'},{size:8,target:9,method:'linear'}],
 binary:[{size:7,target:8,method:'binary'},{size:15,target:16,method:'binary'}],
 compare:[{size:7,target:1,method:'linear'},{size:7,target:1,method:'binary'},{size:7,target:8,method:'linear'},{size:7,target:8,method:'binary'}]
};
export const searchResourceCases=[
 {title:'再帰で必要な控えを数える',
  prompt:'番号順の15冊で最後の本を二分探索します。番号８、12、14、15を調べます。再帰版では一回の呼び出しごとに控えが一枚必要で、結果が戻るまで残します。一度に何枚必要ですか？',
  options:[['1','１枚'],['4','４枚'],['15','15枚']],answer:'4',
  review:'結果が見つかるまでは４回の呼び出しがすべて残るので、最多で４枚です。'},
 {title:'繰り返しで使う控えを比べる',
  prompt:'同じ二分探索を、範囲の両端と中央を毎回上書きする繰り返しで行います。棚を15冊から31冊に増やすと、探索用に同時に使う控えはどう変わりますか？',
  options:[['double','およそ２倍になる'],['extra','一枚増える'],['fixed','同じ枚数を使い回す']],answer:'fixed',
  review:'繰り返し版は範囲を上書きするので、棚を増やしても追加の記憶量は一定です。'},
 {title:'時間と記憶の条件に合う探索を選ぶ',
  prompt:'本の並びは番号順です。追加の記憶量を冊数によらず一定に保ち、最悪の場合の比較回数も減らしたいときは、どの方法を選びますか？',
  options:[['linear','順番に一冊ずつ調べる'],['recursive','再帰で二分探索する'],['iterative','繰り返しで二分探索する']],answer:'iterative',
  review:'繰り返し版の二分探索は追加領域が一定で、最悪時の比較回数は冊数の対数に比例します。順番探索の最悪時の比較回数は冊数に比例し、再帰版は呼び出しの控えが対数に比例して増えます。'},
 {title:'並びがそろっていない棚を調べる',
  prompt:'別の棚は並びがばらばらです。並べ替えず一度だけ探すとき、この二つのうち確実に探せるのはどちらですか？',
  options:[['linear','順番に一冊ずつ調べる'],['iterative','繰り返しで二分探索する']],answer:'linear',
  review:'二分探索で半分を除けるのは、番号順に並んでいるからです。順番探索は並びに関わらず使えます。'}
];

export function replayComplexity(kind,history){
 const cases=complexityCases[kind];if(!cases||!Array.isArray(history))return null;
 let scene=0,low=1,high=cases[0].size,count=0,found=false,finished=false,done=false,results=[],last='';
 for(const action of history){
  if(typeof action!=='string'||done)return null;
  if(kind==='compare'&&scene>=cases.length){
   const resource=searchResourceCases[scene-cases.length];
   if(action!==`resource:${resource.answer}`)return null;
   scene++;
   done=scene===cases.length+searchResourceCases.length;
   continue;
  }
  if(action==='next'){
   if(!finished)return null;const task=cases[scene];results.push({size:task.size,target:task.target,method:task.method,count,found});scene++;done=scene===cases.length&&kind!=='compare';
   if(scene<cases.length){low=1;high=cases[scene].size;count=0;found=false;finished=false;last='';}continue;
  }
  if(finished)return null;const task=cases[scene],expected=task.method==='linear'?low:Math.floor((low+high)/2);
  if(action!==`probe:${expected}`)return null;
  count++;
  if(expected===task.target){found=true;finished=true;last=`番号${expected}を見つけました。`;}
  else{if(task.method==='linear'||expected<task.target)low=expected+1;else high=expected-1;finished=low>high;last=finished?'調べる本がなくなりました。見つかりません。':`番号${expected}を調べました。`;}
 }
 return {scene,low,high,count,found,finished,done,results,last};
}
