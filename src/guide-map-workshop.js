import {changingConditions,measurement} from './workshop-measurements.js';

const pictures={
 wall:{name:'広場に飾ってある絵',origin:'絵を描いた人を案内所で聞ける',study:false,share:false},
 lesson:{name:'工房の見本にだけ預かった絵',origin:'絵師の署名と見本用の約束がある',study:true,share:false},
 diary:{name:'旅人が写して渡した道の手帳',origin:'旅人の名前と出歩いた道が記され、広く使う約束はない',study:false,share:false},
 release:{name:'公開する案内にも使ってよい絵',origin:'絵師の署名と公開用の約束がある',study:true,share:true},
};
const options=Object.fromEntries(Object.entries(pictures).map(([key,{name}])=>[key,name]));
const origin=measurement('案内図の見本にする絵が三枚あります。見た目が似ていても、誰から預かり、どこまで使えるかが違います。裏の控えを一枚ずつ開こう。',
 [['image','机に置く絵',options]],({image})=>{
  const data=pictures[image];
  return [['控えにあること',data.origin],['読む約束',data.study?'どういう仕事に使えるかを確かめられる':'飾ってあるだけでは見本に使えるか決まらない']];
 },Object.keys(options).map(image=>({image})));

const use=measurement('絵を見本にする仕事と、できた案内を外に配る仕事があります。絵の控えと今回の仕事を照らし合わせ、使えるものを選ぼう。',
 [['image','使いたい絵',options],
  ['task','今回の仕事',{study:'工房の内側で見本を試す',share:'広場に案内図を配る'}]],({image,task})=>{
   const data=pictures[image],allowed=data[task];
   return [['控えの条件に合うか',allowed?'預かった約束の範囲に入る':'この仕事に使ってよいか作者に確かめる'],
    ['案内作りを続けるには',allowed?'使った絵と作者を控える':'許しが分かる絵に替えるか、使えるか尋ねる']];
 },[{image:'wall',task:'study'},{image:'lesson',task:'study'},{image:'lesson',task:'share'},{image:'release',task:'share'}]);

const trail=measurement('絵を預かって見本を作り、できた案内を配るまでに、絵師に確かめたいことは変わります。どの机で、どんな約束を読むか見てみよう。',
 [['step','案内ができるまでの机',{keep:'元の絵を預かる机',practice:'絵を見本に試す机',publish:'できた道案内を見せる机'}]],({step})=>[
   ['確かめたいこと',{keep:'どこから受け取り、どんな控えを置くか',practice:'作者との約束で見本にできるか',
     publish:'できた図に元の絵と似た部分がないか、配ってよいか'}[step]],
 ],[{step:'keep'},{step:'practice'},{step:'publish'}]);

const resemblance=measurement('できた案内図の橋が、絵師の絵にある橋とよく似ています。元の絵と並べる例と、直して別の図にする例で、作者に相談できる手がかりを残そう。',
 [['plan','広場に出す前の確認',{name:'見本の作者の名前だけ書いてすぐ配る',
   examine:'似ている部分を開き、作者と配布の約束を確かめる',
   replace:'似ている橋の絵を作り直し、できた図を確認し直す'}]],({plan})=>[
   ['案内所が分かったこと',{name:'名前を書いたが、橋の絵を配ってよいか調べていない',
    examine:'似ている橋の形と使う条件を絵師に尋ねた',
    replace:'作り直した橋と元の絵を比べられる'}[plan]],
 ],[{plan:'name'},{plan:'examine'},{plan:'replace'}]);

const local=measurement('町が違うと、案内所に求められる控えも違います。一つの町は、作者から絵を借りる条件を照らし合わせます。別の町は、多くの作り手に仕掛けを渡す係に、絵をどう選んだかの説明を求めます。',
 [['town','案内を出す町',{drawing:'借りた絵の条件を確かめる町',tools:'道具を広める係に説明を求める町'}],
  ['record','確認する控え',{drawing:'絵を使う場面と作者の許し',tools:'絵を選ぶ決まりと使った資料のまとまり'}]],({town,record})=>[
   ['この控えから調べられること',town===record?'今の仕事で町が知りたいことを読める':'もう一方の条件も別に確かめる必要がある'],
 ],[{town:'drawing',record:'drawing'},{town:'tools',record:'drawing'},{town:'tools',record:'tools'}]);

const announce=measurement('絵師と町の人に、案内をいつ出せるか知らせます。使うと決めた絵だけを載せる場合と、分からない絵を保留した理由や相談先も書く場合を比べよう。',
 [['explain','広場に出す控え',{simple:'使う絵だけを掲示する',with:'使う絵、確認中の絵、作り直す案、相談先を知らせる'}]],({explain})=>[
   ['絵師が確かめられたこと',explain==='simple'?'理由や自分の絵の扱いを話す相手が分からない':'自分の絵の扱いと相談先が分かる'],
   ['旅人が案内を読めるか',explain==='with'?'許しを確認した図で先に案内できる':'確認中のところがどこか分からない'],
 ],[{explain:'simple'},{explain:'with'}]);

export const guideMapWorkshop={
 'guide-training-sources':changingConditions([origin,use,trail,resemblance,local,announce]),
};
