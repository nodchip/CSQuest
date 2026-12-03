import { changingConditions, measurement } from './workshop-measurements.js';

const table={
 fast:['印を照合する計算を手伝う台',12,false,true],
 closed:['鍵を扱う仕事を別室へ分けた台',28,true,false],
 common:['別の係と入口の道具を分け合う台',28,false,true],
};
const hardware=measurement('印を照合する机と、鍵を預ける部屋を選びます。早く終わる仕事と、別の係から鍵に直接届くかは別に確かめよう。',
 [['machine','試す台',Object.fromEntries(Object.entries(table).map(([key,[label]])=>[key,label]))]],
 ({machine})=>{
  const [,elapsed,separate,shared]=table[machine];
  return [['印の照合にかかった時間',elapsed+'刻'],
   ['鍵を扱う部屋',separate?'他の机から直接は開けない':'この台だけでは他の机から鍵を分けられない'],
   ['別の係と分け合う入口',shared?'同じ入口を使う日の待ち時間は別に調べる':'この試しでは別の入口を使う']];
 },Object.keys(table).map(machine=>({machine})));
const evidence=measurement('港に新しい仕切りの部品が届きました。どの机のための部品で、届いた後に本当に使えたかを、目印と台の控えで確かめよう。',
 [['record','読む紙',{inventory:'使っている台と、交換用の部品の印',installed:'交換した後に台を起こした時の控え',division:'鍵を使う机と、普通の荷を数える机の置き方'}]],
 ({record})=>[['確かめること',{inventory:'交換する部品が、この台の型と版に合っているか',
  installed:'新しい版で動いているか、読む係と待つ長さが変わったか',
  division:'鍵を使う仕事の入り口と、他の係と分け合う部品の場所'}[record]]],
 [{record:'inventory'},{record:'installed'},{record:'division'}]);

const available={
 now:['港で今使っている時刻の控え',false,'水にぬれたため時刻は読めない'],
 copy:['朝に点検した別の写し',true,'朝の時刻を示せる。今の出航は確認中'],
 local:['桟橋の当番から届いた知らせ',true,'出航の可否を別の便で確認できた'],
};
const route=measurement('雨で港の控えが読めなくなりました。別の棚の時刻と、桟橋の当番から届いた知らせで、今の旅人にどこまで伝えられるか調べよう。',
 [['source','広場に届いた控え',Object.fromEntries(Object.entries(available).map(([key,[label]])=>[key,label]))]],
 ({source})=>[['窓口で読めるか',available[source][1]?'読める':'読めない'],
  ['旅人に伝えること',available[source][2]]],Object.keys(available).map(source=>({source})));
const controls=measurement('案内を出す窓口を戻す前に、時刻を直せる条件を調べます。書き間違い、役目が終わった係、今日の係が持つ札で、今の案内が変わるか確かめよう。',
 [['source','変更を頼んだ札',{invalid:'今日の係だが時刻の数字が足りない',other:'昨日までの係から届いた札',current:'今日の係が確認した正しい時刻の札'}]],
 ({source})=>{
  const accepted=source==='current';
  return [['掲示した時刻',accepted?'確認済みの11時を掲示した':'最後に確認した10時を残した'],
   ['係が調べたこと',{invalid:'時刻として読めるか先に調べ、札を返した',
    other:'今日の当番の札か確かめ、変更を断った',current:'担当と時刻を確かめ、変更した時刻を控えた'}[source]]];
 },[{source:'invalid'},{source:'other'},{source:'current'}]);

const people={
 keeper:['今日の係が、中止を伝えるために使う','港の相談窓口の控え'],
 traveler:['本人が、連絡先を訂正するために使う','本人の控えと届けた訂正'],
 public:['広場で今日の出航時刻を読む','時刻だけ。連絡先は出さない'],
};
const uses=measurement('舟が欠航した時にだけ、旅人へ連絡できるよう控えを受け取ります。三つの窓口で何を読めるかを比べ、本人がどこで名前や連絡先を直せるか見よう。',
 [['viewer','控えを使う人',Object.fromEntries(Object.entries(people).map(([key,[label]])=>[key,label]))],
  ['request','本人から届いた札',{read:'連絡を受ける場所を確認したい',correct:'花屋から灯りの宿へ訂正したい'}]],
 ({viewer,request})=>{
  const place=viewer==='traveler'&&request==='correct'?'灯りの宿':'花屋';
  return [['見えるもの',people[viewer][1]],
   ['確認できた送り先',viewer==='public'?'出航の札には載せない':place],
   ['申込のときに知らせること','舟が休みになった連絡に使うことと、控えを置く期限']];
 },[{viewer:'keeper',request:'read'},{viewer:'traveler',request:'read'},
  {viewer:'traveler',request:'correct'},{viewer:'public',request:'correct'}]);

const contacts=[{id:'甲',valid:6},{id:'乙',valid:10},{id:'丙',valid:12}];
const protect=measurement('七日目に台帳が止まり、五日目の写しを開きました。写しの中に、もう期限の過ぎた控えもあります。約束した日までの控えだけが使えるか確認しましょう。',
 [['shelf','読む台帳',{now:'いま使う台帳',copy:'五日目の写し'}],
  ['rule','台帳を開く前の約束',{all:'写しの中の行をそのまま戻す',check:'今日の日にちで期限を確かめ、使える控えを戻す'}]],
 ({shelf,rule})=>{
  const selection=contacts.filter(contact=>(shelf==='copy'&&rule==='all')||contact.valid>=7);
  return [['今の窓口で使える控え',selection.map(({id})=>id).join('、')],
   ['期限を過ぎた甲の控え',selection.some(({id})=>id==='甲')?'使える方に戻ってしまった':'今の台帳では使えない']];
 },[{shelf:'now',rule:'all'},{shelf:'copy',rule:'all'},{shelf:'copy',rule:'check'}]);

export const seTrustAndRecords={
 'workshop-separate-hardware-boundaries-from-claims-about-speed-and-safety':changingConditions([hardware,evidence]),
 'workshop-keep-a-critical-ferry-notice-service-dependable-during-different-failures':changingConditions([route,controls]),
 'workshop-trace-a-ferry-contact-record-through-access-correction-and-retention':changingConditions([uses,protect]),
};
