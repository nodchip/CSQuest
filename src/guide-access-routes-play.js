import {noticeReadRows} from './guide-network-access.js';
import {changingConditions,measurement} from './workshop-measurements.js';

const samples=measurement('町と村で、旅の知らせを受け取った人の控えがあります。どの地域の控えを開くか選んで、町と村の差を比べよう。',
 [['sample','開く控え',{all:'旅の道を結ぶ三つの地域',winter:'冬に道が閉じる地域',ferry:'舟が毎日来る地域'}]],
 ({sample})=>{
  const id={all:0,winter:1,ferry:2}[sample];
  const [,town,village]=noticeReadRows[id];
  return [['控えに載った町の割合',town],['控えに載った村の割合',village],
   ['町から村を引いた差',parseInt(town,10)-parseInt(village,10)+'ポイント']];
 },[{sample:'all'},{sample:'winter'},{sample:'ferry'}]);
const people=[
 {name:'エダ',place:'町',needs:['wide']},
 {name:'シキ',place:'谷',needs:['cheap']},
 {name:'ナズ',place:'谷',needs:['evening','readable']},
 {name:'カノ',place:'山',needs:['wide','private']},
];
const schemes={
 equip:{routes:['町','谷','山'],supports:['wide'],note:'窓口が閉まる時刻と、言葉や料金は前のまま'},
 help:{routes:['町','谷','山'],supports:['wide','cheap','evening','readable'],note:'料金と時刻を見直し、読める言葉の札を用意した'},
 full:{routes:['町','谷','山'],supports:['wide','cheap','evening','readable','private'],note:'名前を出さずに意見を届けられる場所も用意した'},
};
const canAct=(person,scheme)=>scheme.routes.includes(person.place)&&person.needs.every(need=>scheme.supports.includes(need));
const letPeopleTry=measurement('知らせを読んで相談を申し込みたい四人がいます。家のそばまで道が通るようにした場合と、料金・開く時刻・言葉の札を替えた場合を試そう。案内所の外から気付かれずに相談できる場所も用意できます。',
 [['scheme','案内所でできること',{equip:'道を三つの地域に通す',help:'料金・時刻・言葉の札も替える',full:'人目を避けて相談できる場所も足す'}]],
 ({scheme})=>{
  const selected=schemes[scheme];
  const eligible=people.filter(person=>canAct(person,selected));
  const waiting=people.filter(person=>!canAct(person,selected));
  return [['試した条件',selected.note],['相談を申し込めた人',eligible.map(person=>person.name).join('・')],
   ['申し込めなかった人',waiting.map(person=>person.name).join('・')||'なし']];
 },[{scheme:'equip'},{scheme:'help'},{scheme:'full'}]);
const opportunity=measurement('次は、四人がそれぞれ使いたい案内を試します。学び舎に申し込む時間、支援の窓口へ行く費用、身近な言葉で町へ伝えること。道だけを通す場合と、必要な手立てを足す場合を比べよう。',
 [['scheme','地域の案内',{equip:'道を通す',help:'料金・時刻・言葉の札も替える',full:'人目を避けて相談できる場所も足す'}]],
 ({scheme})=>{
  const admitted=people.map(person=>canAct(person,schemes[scheme]));
  return [['学び舎に申し込むエダとナズ',[0,2].filter(i=>admitted[i]).length+'人'],
   ['支援の窓口に相談するシキ',admitted[1]?'届いた':'窓口へ行けなかった'],
   ['町へ意見を託すカノ',admitted[3]?'託せた':'名前を見られるので預けられなかった']];
 },[{scheme:'equip'},{scheme:'help'},{scheme:'full'}]);
const decisionRows=[
 ['道を通す・料金を決める','伝令組合'],['出す知らせと共有する控えを決める','案内所'],
 ['遠くから使う写し台を貸す','貸し台の工房'],
];
const control=measurement('伝令の道、掲示、写し台を同じ組が引き受ける場合と、それぞれ別の係が持つ場合を見よう。どの決め事の相談先が同じになるでしょう？',
 [['organizers','係の分け方',{spread:'伝令・案内・貸し台の三つの係',bundled:'一つの組が全部を引き受ける'}]],
 ({organizers})=>{
  const owners=decisionRows.map(([decision,owner])=>[decision,organizers==='bundled'?'伝令組合':owner]);
  return [...owners,['実際にある相談先',new Set(owners.map(([,owner])=>owner)).size+'か所']];
 },[{organizers:'spread'},{organizers:'bundled'}]);
const fallback=measurement('いつもの伝令が止まりました。別の伝令へ控えを渡すには、同じ書き方の控えが要ります。橋の閉鎖のように急ぐ知らせは、木の掲示でも出してみよう。',
 [['record','残していた写し',{local:'前の係だけが読める控え',shared:'別の係も読める書き方の控え'}],
  ['board','急ぐ知らせ',{none:'代わりの掲示なし',onsite:'木の掲示を出す'}]],
 ({record,board})=>{
  const transferable=record==='shared';
  return [['別の伝令へ渡せた控え',transferable?4:0],['町の木の掲示',board==='onsite'?'閉鎖を読める':'閉鎖を読めない'],
   ['町の窓口に来られない人への知らせ',transferable?'別の伝令から届く':'まだ届かない']];
 },[{record:'local',board:'none'},{record:'shared',board:'none'},{record:'shared',board:'onsite'}]);
const voice=measurement('地元の人には、町の決め事を読んで、自分の考えも届けたい人がいます。片道だけの知らせと、返事も受け取れる伝令を比べよう。',
 [['route','知らせの道',{off:'道がふさがった',news:'町から村への便だけ',reply:'知らせと返事を運ぶ便'}]],
 ({route})=>[['村で町の知らせを読む',route==='off'?'読めない':'読める'],
  ['村から町へ意見を届ける',route==='reply'?'届けられる':'届かない']],
 [{route:'off'},{route:'news'},{route:'reply'}]);
const commitment=measurement('山の便が滞る日でも、四人が知らせを読み、安心して意見を届けられるようにしよう。道・窓口・本人に合う相談のしかたを組み合わせ、用意した道を試してね。',
 [['scheme','届け方と相談先',{usual:'いつもの伝令だけ',desk:'伝令と受け付けの窓口',private:'窓口と名前を出さずに使える相談先も用意する'}]],
 ({scheme})=>{
  const available=scheme==='usual'?{...schemes.equip,routes:['町','谷']}:scheme==='desk'?schemes.help:schemes.full;
  const reading=people.filter(person=>available.routes.includes(person.place)&&person.needs.filter(need=>need!=='private')
   .every(need=>available.supports.includes(need)));
  const responding=people.filter(person=>canAct(person,available));
  return [['町の知らせを読めた人',reading.length+'人'],['事情に合わせて意見を送れた人',responding.length+'人'],
   ['まだ意見を届けられない人',people.filter(person=>!responding.includes(person)).map(person=>person.name).join('・')||'なし']];
 },[{scheme:'usual'},{scheme:'desk'},{scheme:'private'}]);

export const guideAccessRoutesPlay={
 'guide-network-access':changingConditions([samples,letPeopleTry,opportunity,control,fallback,voice,commitment]),
};
