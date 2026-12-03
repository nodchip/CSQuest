import {changingConditions,measurement} from './workshop-measurements.js';

const handheld=measurement('港の旅人には、短い知らせを選んで読む道具と、地図や絵に触れて開く道具がありました。道具の違いと、どの便が使えるかを別々に比べよう。',
 [['tool','持ち歩く道具',{note:'知らせの名前を順に選ぶ道具',touch:'地図や絵を触って開く道具'}],
  ['place','道具を開く場所',{port:'港から知らせが届く広場',hill:'新しい地図を届ける便が止まった峠'}]],({tool,place})=>[
   ['読めたもの',tool==='note'?'行き先と開所時刻を書いた短い札':place==='port'?'地図と案内の絵を開けた':'港から新しい地図を受け取れない'],
   ['道具とは別に必要なもの','使う場所で受け取れる便と、道具に合う案内'],
 ],[{tool:'note',place:'port'},{tool:'touch',place:'port'},{tool:'touch',place:'hill'}]);

const money=measurement('二つの村で銅貨を受け取る仕掛けがあります。帳面の上で送ることと、村で実際に銅貨を受け取ることの両方を試そう。',
 [['way','遠い村までの道',{open:'知らせを送れる',stop:'知らせが止まっている'}],
  ['desk','受け取る村にあるもの',{coin:'銅貨と引き換える係',none:'帳面を読む台だけ'}]],({way,desk})=>{
   const arrived=way==='open'?6:0;
   return [['村の帳面に届いた銅貨の数',arrived],
    ['実際にその場で持ち帰れた銅貨',desk==='coin'?arrived:0],
    ['できなかった場合に先に確かめること',arrived===0?'知らせを送る道':desk==='none'?'銅貨を受け取れる係':'帳面と枚数の控え']];
 },[{way:'open',desk:'coin'},{way:'open',desk:'none'},{way:'stop',desk:'coin'}]);

const shared=measurement('遠くの工房に12台の計算机があります。毎日二台を借りるか、空いている時に必要な数だけ借りるか選び、展示の日に六台欲しくなった場合を比べよう。',
 [['lease','遠くの机の借り方',{fixed:'いつでも自分の二台だけを借りる',pool:'空いている机を、必要な数だけ借りる'}],
  ['day','必要な机',{common:'普通の日。2台',exhibit:'展示の日。6台'}]],({lease,day})=>{
   const needed=day==='common'?2:6, available=lease==='fixed'?2:12;
   return [['使えた机',Math.min(needed,available)+'台'],
   ['足りなかった机',Math.max(0,needed-available)+'台'],
   ['どの量を控えるか',lease==='fixed'?'契約で借りた二台':'その日に実際に借りた机の数']];
 },[{lease:'fixed',day:'exhibit'},{lease:'pool',day:'exhibit'},{lease:'pool',day:'common'}]);

const borrow=measurement('遠くの工房から、完成した案内箱、作った箱を置ける棚、机と部品を借りられます。借りるものを変えて、自分で用意する物を確かめよう。',
 [['type','頼んだもの',{ready:'でき上がった案内箱',place:'自分の箱を置いて動かせる棚',parts:'計算机と控えをしまう部品'}]],({type})=>[
   ['貸す人がそろえた物',{ready:'案内箱と、箱を動かす道具',place:'箱を動かすための道具と棚',parts:'計算机と保管の部品'}[type]],
   ['借りた人が用意する物',{ready:'案内に載せたい情報と使う約束',place:'案内箱と、中で使う控え',parts:'使う道具と、その土台になる決まりや控え'}[type]],
 ],[{type:'ready'},{type:'place'},{type:'parts'}]);

const offline=measurement('峠で書いた道の控えが、港の帳面に届く前に便が止まりました。道具を閉じても残る控えと、便が戻ってからどちらの帳面に載るかを比べよう。',
 [['device','峠で使う控え',{remote:'港にある控えだけを使う',keep:'道具に控えを保存しておく'}],
  ['path','港の便',{off:'便は止まっている',on:'便が戻った'}]],({device,path})=>[
   ['峠の控え',device==='keep'?'道具を閉じても道の控えが残る':path==='off'?'港には道の控えを追加できない':'港の控えを開ける'],
   ['港の控え',path==='on'&&device==='keep'?'追記した控えを送り、届いたことを確かめられる':'峠で書いた控えはまだ届いていない'],
 ],[{device:'remote',path:'off'},{device:'keep',path:'off'},{device:'keep',path:'on'}]);

const talk=measurement('遠いところへ、今日の集まりの絵を送ります。友だちだけに渡す絵と、広場の誰でも読める絵で、どこにいるかの印まで渡るか試そう。',
 [['publish','絵を見せる相手',{public:'広場の掲示を読む人',friends:'頼んだ友だち二人'}],
  ['place','絵に付ける印',{show:'今いる場所の印を付ける',hide:'場所の印を省く'}]],({publish,place})=>[
   ['絵を見られる人',publish==='public'?'広場の掲示を開いた人':'選んだ二人の友だち'],
   ['絵と一緒に広がったこと',place==='show'?'絵を出した場所も伝わった':'場所の印は渡らなかった'],
 ],[{publish:'public',place:'show'},{publish:'friends',place:'show'},{publish:'friends',place:'hide'}]);

export const archivePortableTools={
 'archive-mobile-cloud':changingConditions([handheld,money,shared,borrow,offline,talk]),
};
