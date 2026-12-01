import {pumpingContrast,pumpingParts} from './cfl-pumping.js';
import {converseCases,converseResult,regularPump} from './regular-pumping.js';

export const pumpOrderCards=[
 '門に、補題で使う長さ p を示してもらう',
 'p に合わせ、言語に入る十分長い巻物を選ぶ',
 '門に、補題の制約を守って巻物を分割してもらう',
 '分け方を見て、繰り返す回数を決め、言語の外に出るか調べる',
 '最初に好きな分け方を選び、その一つで失敗すれば証明を終える',
];
export const pumpRegularCards=[
 'a と b を p 個ずつ並べる。長さ p の先頭はすべて a になる',
 '繰り返す y は空にできるので、a を一つも取り除かない',
 'y は先頭 p 文字の中にあり、長さは１以上。０回にすると a だけが減る',
 'どの許された分け方でも、０回にすれば a と b の数が合わなくなる',
];
export const pumpContextCards=[
 '繰り返す v と y は、合わせて少なくとも一文字ある',
 '間の x を含む vxy は長さ p 以下なので、一度に三色すべてには届かない',
 'v と y を同時に０回にすると、減る色と減らない色ができる',
 'v と y の間が何文字離れても、分け方として使える',
];
export const pumpContrastCards=[
 'aabb から a だけを取り除く一通りが失敗したので、入れ子の決まりではこの並びを表せない',
 '隣り合う a と b を一つずつ、同じ回数だけ繰り返せば同数のまま',
 '補題を否定するには、条件に合う分け方を一つ残らず退ける必要がある',
 '前後の a と b が同数かどうかは、文字を伸縮しても必ず同じ',
];
export const pumpConverseCards=[
 '補題に合う分け方があれば、有限状態で表せると結論できる',
 'a が２個なら先頭の aa を一緒に増減すると、a の数が１になることはない',
 '異なる数の b を読んだ接頭辞は、同じ数の c を続けて区別できる',
 'a が１個のとき、先頭の ab を繰り返しても三色の順番は変わらない',
];

const exact=(choice,expected)=>choice.length===expected.length&&expected.every(i=>choice.includes(i));
const verdict=accepted=>accepted?'条件に合う':'条件から外れる';
const print=word=>word||'何も書いていない列';

export function regularPumpSplits(p){
 return Array.from({length:p},(_,start)=>Array.from({length:p-start},(_,length)=>regularPump(p,start,length+1,0))).flat();
}

export function contextPumpSplits(p){
 const splits=[];
 for(let start=0;start<3*p;start++){
  const width=Math.min(p,3*p-start);
  for(let v=0;v<=width;v++)for(let x=0;x<=width-v;x++)for(let y=0;y<=width-v-x;y++){
   if(v+y>0)splits.push(pumpingParts(p,start,v,x,y));
  }
 }
 return splits;
}

export function runPumpOrder(choice){
 const ok=choice.length===4&&choice.every((value,index)=>value===index);
 return {ok,lines:[
  'まず補題の p が示され、こちらがその p に合わせて巻物を選びます。',
  '相手が許された分け方を選びます。こちらは、その分け方を壊す回数を最後に選びます。',
  '許された分け方が一つでもすべての回数に耐えれば、その巻物だけで補題を否定することはできません。',
  '部屋をたどる門では同じ部屋に戻る道を、入れ子の決まりでは中を広げて同じ書き換えの印に戻る部分を繰り返せます。',
 ]};
}

export function runPumpRegular(choice){
 const splits=regularPumpSplits(3);
 const lines=splits.map(trial=>[trial.x,trial.y,trial.z].map(print).join(' / ')+' で y を０回にすると '+trial.result+'。'+verdict(trial.inLanguage)+'。');
 lines.push('p が３の場合は '+splits.length+' 通り。任意の p でも、取る y が a だけを含むため、b の数は変わりません。');
 return {ok:exact(choice,[0,2,3]),lines};
}

export function runPumpContext(choice){
 const splits=contextPumpSplits(3);
 const lines=['within','ab','bc'].map(category=>{
  const group=splits.filter(split=>split.category===category);
  const test=group.find(split=>category==='within'||(split.v&&split.y&&new Set(split.v+split.y).size===2));
  return '範囲 '+test.span+' で v='+print(test.v)+'・y='+print(test.y)+' を除くと '+test.pumped+
    '。同じ範囲の種類を持つ '+group.length+' 通りのうち、'+group.filter(split=>split.inLanguage).length+' 通りで三色が同数のままです。';
 });
 lines.push('p がいくつでも、変える範囲は二色まで。v と y を０回にすると少なくとも一文字が減り、別の色は同じ数のままです。');
 return {ok:exact(choice,[0,1,2]),lines};
}

export function runPumpContrast(choice){
 const trials=['single','balanced'].flatMap(mode=>[0,2].map(count=>({mode,count,...pumpingContrast(2,mode,count)})));
 return {ok:exact(choice,[1,2]),lines:[
  ...trials.map(trial=>'v='+trial.v+'・y='+print(trial.y)+' を '+trial.count+' 回にすると '+trial.result+'。'+verdict(trial.inLanguage)+'。'),
  '二色を一つずつ変える分け方では、何回にしても二色の数がそろいます。',
 ]};
}

export function runPumpConverse(choice){
 const lines=Object.entries(converseCases).map(([id,{word,length}])=>{
  const shorter=converseResult(id,length,0),longer=converseResult(id,length,2);
  return word+' の先頭 '+shorter.y+' を０回にすると '+shorter.result+'、２回にすると '+longer.result+'。どちらも条件に合います。';
 });
 const order=converseResult('one',2,2);
 lines.push('先頭の ab を２回にした '+order.result+' は、a の後に b と c が続く順を崩すので条件から外れます。');
 lines.push('先頭の a の後に b を何個読んだか、同じ続きの c を加えて区別できます。必要な状態に固定の上限はありません。');
 return {ok:exact(choice,[1,2]),lines};
}
