export const complexityCases={
 linear:[{size:4,target:1,method:'linear'},{size:4,target:4,method:'linear'},{size:8,target:9,method:'linear'}],
 binary:[{size:7,target:8,method:'binary'},{size:15,target:16,method:'binary'}],
 compare:[{size:7,target:1,method:'linear'},{size:7,target:1,method:'binary'},{size:7,target:8,method:'linear'},{size:7,target:8,method:'binary'}]
};
export const searchResourceCases=[
 {title:'別の台に頼むたび残す控えを数える',
  prompt:'番号順の15冊で、残った範囲の真ん中を見て最後の本を探します。番号８、12、14、15を調べます。残りの範囲を別の台に頼むたび、答えが返るまで控えを一枚ずつ残すと、一度に何枚必要ですか？',
  options:[['1','１枚'],['4','４枚'],['15','15枚']],answer:'4',
  review:'答えが出るまで４回分の控えが残るので、一番多いときは４枚です。'},
 {title:'繰り返しで使う控えを比べる',
  prompt:'今度は一つの台で、探す範囲の両端と真ん中をそのつど書き直します。棚を15冊から31冊に増やすと、一度に置く控えはどう変わりますか？',
  options:[['double','およそ２倍になる'],['extra','一枚増える'],['fixed','同じ枚数を使い回す']],answer:'fixed',
  review:'探す範囲を同じ控えに書き直すので、本を増やしても控えは増えません。'},
 {title:'調べる回数と控えの枚数を抑える',
  prompt:'本は番号順です。本が増えても控えの枚数を増やさず、一番手間がかかる場合でも調べる回数を抑えたいときは、どう探しますか？',
  options:[['linear','順番に一冊ずつ調べる'],['recursive','真ん中で絞り、残りを別の台に頼む'],['iterative','真ん中で絞り、一つの台で続ける']],answer:'iterative',
  review:'一つの台で真ん中を調べていけば、控えを使い回せます。本が倍になっても、調べるのは多くて一回増えるだけです。端から一冊ずつ探すと、全部調べる場合があります。別の台に頼む方法では、頼んだ回数だけ控えが増えます。'},
 {title:'並びがそろっていない棚を調べる',
  prompt:'別の棚は並びがばらばらです。並べ替えず一度だけ探すとき、この二つのうち確実に探せるのはどちらですか？',
  options:[['linear','順番に一冊ずつ調べる'],['iterative','真ん中で絞り、一つの台で続ける']],answer:'linear',
  review:'真ん中を調べて半分を除けるのは、番号順の棚だけです。ばらばらの棚なら、端から一冊ずつ調べましょう。'}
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
