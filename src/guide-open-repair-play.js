import { changingConditions, measurement } from './workshop-measurements.js';

const permits={
 show:['作り方を読むだけ許された巻物',true,false,false,false],
 borrow:['使って直せるが、写しを渡せない巻物',true,true,true,false],
 share:['使い、読み、直してから写しも渡せる巻物',true,true,true,true],
};
const freedoms=measurement('隣の町にも水時計を直せる人を増やします。三つの巻物を開き、読むこと、使うこと、直すこと、写しを渡すことが許されているか調べよう。',
 [['rule','巻物に添えた許し',Object.fromEntries(Object.entries(permits).map(([id,[label]])=>[id,label]))]],
 ({rule})=>permits[rule].slice(1).map((ok,i)=>[['作り方を読む','用途を問わず使う','直したものを作る','写しを人に渡す'][i],ok?'できる':'許しがない']),
 Object.keys(permits).map(rule=>({rule})));

const restrictions={
 notice:['写しに元の作者の印を残す',true,true,true],
 town:['隣町の人は案内道具に使えない',true,false,true],
 sale:['代金を取って直すときは使えない',true,true,false],
};
const definition=measurement('町では、どこで何のために使う人でも直して渡せる巻物を分けて置きます。許しの札を選び、隣町の係と、仕事として直す係の両方が使えるか確かめよう。',
 [['condition','巻物に付いた決まり',Object.fromEntries(Object.entries(restrictions).map(([id,[label]])=>[id,label]))]],
 ({condition})=>restrictions[condition].slice(1).map((ok,i)=>[['町の係','隣町の係','代金を受ける職人'][i],ok?'使える':'使えない']),
 Object.keys(restrictions).map(condition=>({condition})));

const toolPart=measurement('よその工房から、直して使える針の仕掛けを借りました。針を交換した人が、自分の水時計でその針を使えるか試そう。',
 [['rule','針の仕掛けの渡し方',{fixed:'針を外せない箱に入れる',replace:'直した針に取り替える手順を添える',copy:'交換できるが、針の作り方の札は見せない'}]],
 ({rule})=>[['直した針で使えるか',rule==='fixed'?'針を取り替えられない':'針を取り替えられる'],
  ['針の作り方の札はあるか',rule==='copy'?'札が渡っていない':'別の工房でも札を読める']],
 [{rule:'fixed'},{rule:'replace'},{rule:'copy'}]);

const far=measurement('手を加えた時計を、隣町が遠くから読めるようにしています。読みにつないだ人にも、時計のどこを直したか分かる巻物を届けよう。',
 [['arrival','読みにつないだ人の手元',{measure:'時刻の返事だけ届く',record:'時刻の返事と、直した仕組みを読む道が届く',original:'時刻の返事と、直す前の巻物だけ届く'}]],
 ({arrival})=>[['直した仕組みを調べられるか',{measure:'返事だけ。仕組みは読めない',record:'使っている版の直した仕組みを読める',original:'元の版は読める。使っている版の変更は読めない'}[arrival]]],
 [{arrival:'measure'},{arrival:'record'},{arrival:'original'}]);

const contributors=measurement('町の人が直し方を提案してくれました。巻物を出しただけの場合と、提案した人に返事が届く場合を比べよう。',
 [['process','工房が決めた手順',{leave:'巻物に書き足せる棚だけ置く',review:'受付の係と、試す日、採る理由を知らせる',inspect:'工房の中で試すが、出した人には知らせない'}]],
 ({process})=>[['提案した人へ届くこと',{leave:'書き足せるが、誰が読むか分からない',review:'受付先、試した結果、採る理由が分かる',inspect:'工房では試した。提案した人は結果を知らない'}[process]]],
 [{process:'leave'},{process:'review'},{process:'inspect'}]);

const counts={plans:[true,false,false],parts:[true,true,false],workbench:[true,true,true]};
const repair=measurement('見習いが、水時計の針を取り替えて、正しい時刻に鐘が鳴るか確かめます。作り方、交換部品、試す道具の三つをそろえよう。',
 [['kit','工房の手元に届く物',{plans:'作り方の巻物',parts:'巻物と交換部品',workbench:'巻物、交換部品と試す道具'}]],
 ({kit})=>{
  const [plan,part,test]=counts[kit];
  return [['作り方を読めるか',plan?'読める':'読めない'],['針を替えられるか',part?'替えられる':'部品がない'],
   ['鐘が時刻通りか試せるか',test?'試しの机で確かめられる':'確認する道具がない']];
 },[{kit:'plans'},{kit:'parts'},{kit:'workbench'}]);

export const guideOpenRepairPlay={
 'guide-open-repair':changingConditions([freedoms,definition,toolPart,far,contributors,repair]),
};
