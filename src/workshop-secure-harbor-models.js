import { changingConditions, measurement } from './workshop-measurements.js';

const stops = {
 hall: ['広場の掲示', '時刻と運休の有無', '浜の窓口と広場で読める'],
 keeper: ['窓口から保管庫へ届く帳面', '担当の便を使う旅人の名簿', '便の係が持つ鍵が必要'],
 paper: ['港の道が途切れた日の窓口', '出航できるかを伝える紙', '港に来られない人には別に知らせる'],
};
const routes = measurement('名簿や時刻表の札が、窓口からどの棚を通るか調べます。三つの場所を開き、そこに要るものと、読める人を確かめよう。',
 [['place','見に行く場所',Object.fromEntries(Object.entries(stops).map(([key,[label]])=>[key,label]))]],
 ({place})=>[['置いておく札',stops[place][1]],['札を読む条件',stops[place][2]]],
 Object.keys(stops).map(place=>({place})));
const issues = {
 names: ['広場の控えに旅人の名前が残る',3,3],
 roles: ['異動した係の鍵を見直していない',2,3],
 papers: ['案内の紙が予備の棚に一枚足りない',2,1],
};
const priorities = measurement('港で見つかった三つの困りごとを順に見ます。起きやすさと、起きたときに受ける影響の大きさを三段階で見積もって、手を付ける順を考えよう。',
 [['issue','読み返す見回りの控え',Object.fromEntries(Object.entries(issues).map(([key,[label]])=>[key,label]))]],
 ({issue})=>{
  const [,frequency,impact]=issues[issue];
  return [['起きやすさ',frequency+' / 3'],['影響の大きさ',impact+' / 3'],['港での見積もり',frequency*impact+'点']];
 },Object.keys(issues).map(issue=>({issue})));

const traffic = {
 local: {label:'晴れの日の帳面',outer:58,entry:83,outerLimit:75,entryLimit:60,guests:23},
 wide: {label:'霧の日の帳面',outer:110,entry:56,outerLimit:75,entryLimit:60,guests:22},
 fair: {label:'祭りの日の帳面',outer:60,entry:52,outerLimit:75,entryLimit:60,guests:47},
};
const queues=measurement('混んだ窓口の記録が届きました。外から港へ来る道と、港の入口でそれぞれどこまで通れたかを読み、普通に来た旅人が含まれる日も確かめよう。',
 [['day','確認する日の控え',Object.fromEntries(Object.entries(traffic).map(([key,{label}])=>[key,label]))]],
 ({day})=>{
  const {outer,entry,outerLimit,entryLimit,guests}=traffic[day];
  return [['外の便',outer+' / '+outerLimit],['窓口の入口',entry+' / '+entryLimit],
   ['通れる数を超えている場所',outer>outerLimit?'外から来る便':entry>entryLimit?'港の入口':'どちらも通れる'],
   ['数を確認した旅人',guests+'人']];
 },Object.keys(traffic).map(day=>({day})));

const plans = {
 desk:'窓口で流れを調整し、旅人が通るか確認する',
 carrier:'外の便を扱う係と連絡して、流れを調整してもらう',
 notice:'別の掲示で出航を知らせる',
};
const availability=measurement('窓口の入口だけが詰まる日と、外から港へ来る便から詰まる日で、旅人に届く案内を変えて試そう。',
 [['day','見回りの控え',{local:'港の入口だけが混んだ',wide:'外からの便が先に詰まった'}],
  ['plan','港の備え',plans]],
 ({day,plan})=>{
  const deskHelp=plan==='desk'&&day==='local';
  const outsideHelp=plan==='carrier'&&day==='wide';
  return [['窓口の用件を受けられるか',deskHelp||outsideHelp?'窓口へ通れる':'この備えでは窓口の詰まりが残る'],
   ['旅人の出航の知らせ',plan==='notice'?'別の掲示で読める':'窓口を通れた人へ伝える']];
 },[{day:'local',plan:'desk'},{day:'wide',plan:'desk'},{day:'wide',plan:'carrier'},{day:'wide',plan:'notice'}]);

const checks = measurement('窓口は誰でも来られますが、保管庫にある名簿は担当の人が用件を確かめて開きます。入口を通った三人で、どの札を読めるか見よう。',
 [['role','窓口から来た人',{notice:'時刻表を直す係',record:'名簿を整理する係',unknown:'用件がまだ分からない人'}],
  ['asset','開こうとした札',{manifest:'旅人の名簿',schedule:'公開前の時刻表の控え'}]],
 ({role,asset})=>[['入口を通ったか','窓口へ入れた'],
  ['この札を開けたか',(asset==='manifest'&&role==='record')||(asset==='schedule'&&role==='notice')?'担当する札を開けた':'この札は開けない']],
 [{role:'notice',asset:'manifest'},{role:'record',asset:'manifest'},{role:'unknown',asset:'manifest'},{role:'notice',asset:'schedule'}]);

const defenses=measurement('違う種類の困りごとに備えます。誰の用件か確かめる門、名簿を動かした記録、別に残した写しが、それぞれいつ役立つかを調べよう。',
 [['defense','使う備え',{gate:'名簿を開く前に担当を確かめる窓口',log:'更新を記す別の帳面',copy:'前に点検しておいた名簿の写し'}],
  ['issue','起きたこと',{request:'担当でない人が名簿を開こうとした',change:'許された係の変更に食い違いがあった',loss:'元の名簿が読めなくなった'}]],
 ({defense,issue})=>{
  const cases={
   gate:{request:'名簿を開けないようにできた'},
   log:{change:'いつ誰が変更したかを点検できた'},
   copy:{loss:'点検済みの前の名簿を開けた'},
  };
  return [['今回使えた備え',cases[defense][issue]??'この備えだけでは判断・復旧できない']];
 },[{defense:'gate',issue:'request'},{defense:'gate',issue:'change'},{defense:'log',issue:'change'},{defense:'copy',issue:'loss'}]);

const counters={
 full:{label:'通しの名簿から探す窓口',days:30,slow:45},
 minimal:{label:'便ごとに必要な札だけ置く窓口',days:2,slow:55},
 source:{label:'原本をそのつど読み出す窓口',days:1,slow:90},
};
function measureCounter(plan,flow) {
 const {days,slow}=counters[plan];
 const change=flow==='split'&&plan==='minimal'?-4:0;
 const waits=Array.from({length:20},(_,i)=>slow-18+i+change);
 const tail=waits[Math.ceil(.95*waits.length)-1];
 return [['二十人のうち遅い方から二番目の待ち時間',tail+'秒'],['札を残す期間',days+'日'],
  ['待ち時間60秒以内・保管2日以内',tail<=60&&days<=2?'両方を満たす':'どちらかの約束を満たさない']];
}
const counter=measurement('港の受付で二十人が待ちました。遅い方から二番目でも60秒以内を目指し、控えは2日以内に片づけます。三通りの窓口を開いてみよう。',
 [['plan','窓口の控え',Object.fromEntries(Object.entries(counters).map(([key,{label}])=>[key,label]))]],
 ({plan})=>measureCounter(plan,'single'),Object.keys(counters).map(plan=>({plan})));

const rows=measurement('便ごとの控えを用意しました。時刻を聞く列を別にして、同じ二十人で待ち時間を比べよう。置く札の日数も変わっていないか確かめます。',
 [['flow','窓口の並び方',{single:'一列に並ぶ',split:'時刻を聞く人には別の案内係がいる'}]],
 ({flow})=>measureCounter('minimal',flow),[{flow:'single'},{flow:'split'}]);

export const secureHarborModels = {
 'workshop-protect-a-ferry-manifest-by-tracing-assets-and-trust-boundaries':changingConditions([routes,priorities]),
 'workshop-keep-the-ferry-desk-available-during-an-overload':changingConditions([queues,availability]),
 'workshop-protect-the-archive-with-independent-guards-and-safe-defaults':changingConditions([checks,defenses]),
 'workshop-choose-a-private-ferry-counter-that-meets-the-wait-time-limit':changingConditions([counter,rows]),
};
