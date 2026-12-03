import {keeperQuantifiers, noticeImplies} from './garden-notice-logic.js';
import {changingConditions, measurement} from './workshop-measurements.js';

const days={
 canal:['水路だけ使える',true,false,false],
 gate:['門だけ使える',false,true,false],
 rain:['どちらも使えるが長雨',true,true,true],
 closed:['水路も門も使えない',false,false,false],
};
const dayField=['day','見本の日',Object.fromEntries(Object.entries(days).map(([key,[label]])=>[key,label]))];
const canDeliver=value=>value?'配達する':'配達を見送る';
const wording=measurement('庭には水路と門の二つの入口があるよ。どちらかが通れて長雨がなければ配達する。配達の札を掛け、どんな日なら間違えるか試そう。',
 [dayField,['rule','札に書く決まり',{either:'入口が一つでも通れ、長雨がなければ配達',both:'二つとも通れ、長雨がなければ配達',anyWeather:'水路が通れれば、長雨でも配達'}]],
 ({day,rule})=>{
  const [,canal,gate,rain]=days[day];
  const notices={either:(canal||gate)&&!rain,both:canal&&gate&&!rain,anyWeather:canal||(gate&&!rain)};
  return [['札の返事',canDeliver(notices[rule])],['配達係の決まり',canDeliver(notices.either)]];
 },[{day:'canal',rule:'either'},{day:'canal',rule:'both'},{day:'rain',rule:'anyWeather'},{day:'rain',rule:'either'}]);

const gates={
 open:['水路が通れ、門も開く',true,true],
 broken:['水路は通れるが、門は閉じたまま',true,false],
 leave:['水路は通れないが、門は開く',false,true],
 shut:['水路も門も通れない',false,false],
};
const implication=measurement('「水路が通れる日は門を開けておく」と当番が約束しました。二つの入口が同じ状態かどうかとは別に、約束が破られた日を探そう。',
 [['day','見本の日',Object.fromEntries(Object.entries(gates).map(([key,[label]])=>[key,label]))]],
 ({day})=>{
  const [,canal,gate]=gates[day];
  return [['約束を破ったか',noticeImplies(canal,gate)?'破っていない':'水路が通れるのに門が閉じている'],
   ['二つの入口が同じ状態か',canal===gate?'同じ':'違う']];
 },Object.keys(gates).map(day=>({day})));

const forms=measurement('配達の決まりを「入口を先に見る札」と「道ごとに長雨を確かめる札」に書き直します。八通りの日を調べ、二枚とも同じ日に配達できるか比べよう。',
 [['rules','比べる札',{both:'長雨の条件が両方の道にある',omission:'水路からだけ長雨の条件を外す'}]],
 ({rules})=>{
  const allDays=[false,true].flatMap(canal=>[false,true].flatMap(gate=>[false,true].map(rain=>({canal,gate,rain}))));
  const mismatches=allDays.filter(({canal,gate,rain})=>((canal||gate)&&!rain)!==((canal&&(rules==='omission'||!rain))||(gate&&!rain)));
  return [['二枚の返事が違う日',mismatches.length+'通り'],['最初に見つかった違い',
   mismatches.length?'水路が通れて門が閉まり、長雨が降る日':'八通りとも二枚の返事が同じ']];
 },[{rules:'both'},{rules:'omission'}]);

const villages=['北の村','南の村','東の村'];
const assigned=value=>value?'いる':'いない';
const rosters={
 split:['北はミナ、南はハル',[[true,false],[false,true]]],
 shared:['北も南もミナ',[[true,false],[true,false]]],
 east:['北はミナ、南はハル、東は空欄',[[true,false],[false,true],[false,false]]],
 full:['北はミナ、南と東はハル',[[true,false],[false,true],[false,true]]],
};
const rosterField=(...keys)=>['roster','当番表',Object.fromEntries(keys.map(key=>[key,rosters[key][0]]))];
const compare=measurement('村ごとの担当がいることと、一人が全部の村を担当できることを確かめます。二人で村を分けた場合と、一人に任せた場合を比べよう。',
 [rosterField('split','shared')],
 ({roster})=>{
  const {each,shared}=keeperQuantifiers(rosters[roster][1]);
  return [['どの村にも担当がいるか',assigned(each)],['全村を受け持つ一人がいるか',assigned(shared)]];
 },[{roster:'split'},{roster:'shared'}]);
const negate=measurement('東の村にも配達することになりました。「どの村にも担当がいる」と書けるか、東に担当を置く前と後で確かめよう。',
 [rosterField('east','full')],
 ({roster})=>{
  const {each,unserved}=keeperQuantifiers(rosters[roster][1]);
  return [['どの村にも担当がいるか',assigned(each)],['担当が誰もいない村',unserved.map(index=>villages[index]).join('・')||'なし']];
 },[{roster:'east'},{roster:'full'}]);
const scope=measurement('北と南だけを名指しした札と、村が増えても使う札があります。東が加わる前と、東の係が空欄のときで、二枚の返事を比べよう。',
 [rosterField('split','east')],
 ({roster})=>{
  const rows=rosters[roster][1];
  return [['北と南の担当',assigned(keeperQuantifiers(rows.slice(0,2)).each)],['村全体の担当',assigned(keeperQuantifiers(rows).each)]];
 },[{roster:'split'},{roster:'east'}]);

export const gardenNoticePlay={
 'garden-notice-logic':changingConditions([wording,implication,forms,compare,negate,scope]),
};
