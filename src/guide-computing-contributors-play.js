import { changingConditions, measurement } from './workshop-measurements.js';
import { secondEditResults } from './guide-computing-contributors.js';

const workers={
 find:['星の道を手で計算する','計算の手順を組み、仲間と数字を確かめる'],
 change:['計算する新しい台で同じ仕事をする','台が読める指示に直し、元の手順と答えが同じか試す'],
 teach:['台を新しく使う仲間に教える','台を使える席と時間を作り、試した手順を仲間に残す'],
};
const history=measurement('西の計算所では星の道を手で書いていました。新しい台が届いたあとも、どんな仕事をしたか三枚の記録を読もう。',
 [['record','読む記録',Object.fromEntries(Object.entries(workers).map(([key,[label]])=>[key,label]))]],
 ({record})=>[['役目',workers[record][1]]],Object.keys(workers).map(record=>({record})));

const edit=measurement('元の掲示は A、B、C の順です。アオイはBの前にXを、次の係はCの前にYを置くつもりでした。Bの前にXが入った後、Yをどこに置くか試そう。',
 [['mode','Yの置き場所',{old:'最初に見た並びで、左から三番目に置く',new:'Xが入った後の並びで、Cの前に置く'}]],
 ({mode})=>[['札の並び',secondEditResults[mode==='old'?0:1].join(' ')],['Yの次にある札',mode==='old'?'B':'C']],
 [{mode:'old'},{mode:'new'}]);

const later={
 insert:['前に別の係が札を一枚置いた','前に増えた分だけ、元の位置を後ろへずらす'],
 remove:['目印にするCの札を、先に別の係が片づけた','前に置くはずだったCがなくなった。別の場所に置くか確かめる'],
 same:['二人とも同じ札の前に新しい札を置いた','二人が同じ順で読めるよう、新しい札の並びの決まりを用意する'],
};
const collaborators=measurement('台帳では、札を足すほかに抜く仕事もします。元の目印が消えた場合や、二人が同じ場所に置く場合で、何を決めるか調べよう。',
 [['event','先に届いた知らせ',Object.fromEntries(Object.entries(later).map(([key,[label]])=>[key,label]))]],
 ({event})=>[['二人の記録をそろえる時に',later[event][1]]],Object.keys(later).map(event=>({event})));

const roads={round:[['A','B'],['B','C'],['C','A']],full:[['A','B'],['B','C']],short:[['A','B']]};
const crossing=measurement('三つの塔へ伝言を届けます。輪の道を伝言が戻り続けないよう、道を残す数を変え、Aから届く塔を調べよう。',
 [['path','塔どうしが使う道',{round:'A―B、B―C、C―Aの三本',full:'A―BとB―Cの二本',short:'A―Bの一本'}]],
 ({path})=>{
  const edges=roads[path],seen=new Set(['A']),frontier=['A'];
  while(frontier.length){
   const from=frontier.pop();
   for(const road of edges.filter(pair=>pair.includes(from))){
    const to=road.find(tower=>tower!==from);
    if(!seen.has(to)){seen.add(to);frontier.push(to);}
   }
  }
  return [['Aから届く塔',[...seen].sort().join('、')],['輪になるか',edges.filter(([from])=>seen.has(from)).length>=seen.size?'輪がある':'輪はない']];
 },[{path:'round'},{path:'full'},{path:'short'}]);
const exhibits={
 figures:['星の道の計算所','班をまとめた係、台の使い方を教え合った人、結果を照らした人'],
 boards:['同じ掲示を二人で直した試し','離れて書き足した係、届く順を確かめた係'],
 towers:['塔どうしをつないだ試し','渡された知らせを送る係、輪を残さない道を調べた係'],
};
const work=measurement('展示に、作った台だけでなく人の仕事も添えます。三つの帳面から、誰と何を進めたのか確かめよう。',
 [['work','展示する場面',Object.fromEntries(Object.entries(exhibits).map(([key,[label]])=>[key,label]))]],
 ({work})=>[['一緒に進めた仕事',exhibits[work][1]]],Object.keys(exhibits).map(work=>({work})));

export const guideComputingContributorsPlay={
 'guide-computing-contributors':changingConditions([history,edit,collaborators,crossing,work]),
};
