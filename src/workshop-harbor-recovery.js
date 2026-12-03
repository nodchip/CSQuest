import {changingConditions,measurement} from './workshop-measurements.js';

const assessment=measurement('港から、船の時刻を読める係の札を調べてほしいと頼まれました。頼まれた三つの控えを机に出し、使ってよい見本か確かめよう。',
 [['source','机に届いた控え',{model:'架空の旅人で作った見本の帳面',live:'港で今使っている帳面',
  mixed:'見本に本物の旅人の控えが入ったかもしれない'}]],({source})=>[
   ['作業の範囲',source==='model'?'頼まれた見本の中だけで確かめられる':source==='live'?
    '今使う帳面は頼まれた範囲に入らない':'いったん止めて、中身のことを依頼した係に伝える'],
 ],[{source:'model'},{source:'live'},{source:'mixed'}]);

const guard=measurement('窓口の係が代わっても、前の係の印が読めてしまったと点検の控えにありました。直した札と前の札を、昔の当番と今の当番の記録で照らし合わせよう。',
 [['guard','使う許しの札',{before:'前に当番だった人も時刻を更新できる',repair:'いまの当番だけが担当便を更新する'}],
  ['person','時刻を直す人',{former:'担当を外れた係',duty:'担当便を直す今の係'}]],({guard,person})=>{
   const accepted=guard==='before'||person==='duty';
   return [['時刻の扱い',accepted?'見本の便に新しい時刻を記録した':'時刻は前の値のまま'],
     ['点検の控え',accepted&&person==='former'?'昔の係の印で更新された所見と一致':
        person==='former'?'担当を外れたので断り、理由と時刻を控えた':'担当便の修正を受け付けた']];
 },[{guard:'before',person:'former'},{guard:'repair',person:'former'},{guard:'repair',person:'duty'}]);

const scores=(groups)=>groups.flatMap(([value,count])=>Array.from({length:count},()=>value));
const knownDanger=scores([[9,13],[7,3],[5,3],[2,1]]);
const knownGood=scores([[9,2],[7,4],[5,12],[2,62]]);
const knownLimits={low:4,mid:6,high:8};
function alertReport(danger,good,threshold){
 const flaggedDanger=danger.filter(value=>value>=threshold).length;
 const flaggedGood=good.filter(value=>value>=threshold).length;
 return {flaggedDanger,flaggedGood,missed:danger.length-flaggedDanger,received:flaggedDanger+flaggedGood};
}
const warning=measurement('港の見張りが出した百枚の札を、人が先に見直しました。困ることがあった札は20枚です。どの目盛りで鐘を鳴らすかの目安を変え、必要な知らせと、違った知らせを数えよう。',
 [['threshold','鐘を鳴らす目安',{low:'目盛り4から',mid:'目盛り6から',high:'目盛り8から'}]],({threshold})=>{
   const counts=alertReport(knownDanger,knownGood,knownLimits[threshold]);
   return [['困ることが起きて、知らせが出た札',counts.flaggedDanger+'枚'],
    ['困ることは起きず、知らせが出た札',counts.flaggedGood+'枚'],
    ['知らせが出なかった困りごと',counts.missed+'枚'],
    ['見直す係へ届く札',counts.received+'枚']];
 },Object.keys(knownLimits).map(threshold=>({threshold})));

const staffing=measurement('夜の当番は一晩に24枚まで見直せます。風が強い日は鐘が増えるかもしれません。晴れと風の日で、同じ目安を使って何枚見直せるか確かめよう。',
 [['threshold','鐘を鳴らす目安',{low:'目盛り4から',mid:'目盛り6から',high:'目盛り8から'}],
  ['weather','札を確認した別の日',{clear:'晴れた日',wind:'風が強い日'}]],({threshold,weather})=>{
   const good=weather==='wind'?knownGood.map(value=>value+2):knownGood;
   const counts=alertReport(knownDanger,good,knownLimits[threshold]);
   return [['見直す係へ届く札',counts.received+'枚'],
    ['今夜中に全部見直せるか',counts.received<=24?'当番は24枚まで見直せる':(counts.received-24)+'枚を見直す余裕がない'],
    ['知らせが出なかった困りごと',counts.missed+'枚']];
 },[{threshold:'low',weather:'clear'},{threshold:'mid',weather:'clear'},{threshold:'mid',weather:'wind'},{threshold:'high',weather:'wind'}]);

const recover=measurement('受付の帳面の一部が読めなくなり、同じ棚の写しも傷んでいます。離れに置いた写しと簡易の紙の窓口で、どこまで仕事を続けられるか確かめよう。',
 [['source','開く控え',{active:'受付のすぐ隣に置いた写し',sealed:'離れの鍵が掛かった棚の写し',paper:'紙に控えた今日の時刻'}]],({source})=>[
   ['読める内容',{active:'隣の写しも読み直せない',sealed:'先に確認した便と受け付けの写しが読めた',paper:'今日の時刻だけは知らせられる'}[source]],
   ['港の仕事',{active:'受付はまだ戻らない',sealed:'別の台へ戻して通常の仕事を試せる',paper:'新しい席を確定する前に正式な控えを調べる'}[source]],
 ],[{source:'active'},{source:'sealed'},{source:'paper'}]);

const verifyRestore=measurement('離れの写しを持ってきました。新しい台で受付の控えと普段の申し込みを確かめ、別の担当で棚を守れるか試そう。',
 [['policy','戻す前と戻した後にすること',{fast:'写しの見出しを見てすぐ受付を開く',
  verify:'新しい台へ戻し、控えの中身と通常の操作を点検する'}],
  ['permission','写しを預かる係',{shared:'普段の受付の係も写しを書き替えられる',separate:'離れの係だけが写しを書き替えられる'}]],({policy,permission})=>[
   ['受付の再開',policy==='verify'?'古い便の控えと新しい申し込みを確かめた':'元の控えと合うか分からず、まだ席を確定できない'],
   ['普段の受付が止まった時に残る写し',permission==='separate'?'受付の係と離れの写しの権限が分かれている':'受付の係の権限で、離れの写しも変えられる'],
 ],[{policy:'fast',permission:'shared'},{policy:'verify',permission:'shared'},{policy:'verify',permission:'separate'}]);

const component=measurement('港の掲示台には、土台の部品と、その中に組み込まれた時刻を読む部品があります。港の札、土台の控え、送り主の印を開いて届いた品を確かめよう。',
 [['record','部品の来歴を調べる札',{shelf:'港の棚で選んだ部品だけ読む',inner:'土台の控えから中の部品まで読む',
   source:'中の部品の版と、送り手の正式な知らせを照らす'}]],({record})=>[
   ['港の控えから確かめられたこと',{shelf:'土台の版しか分からない',inner:'時刻を読む部品の前の版が見つかった',
    source:'中の部品の版と、送り手が直した版とを照合できた'}[record]],
 ],[{record:'shelf'},{record:'inner'},{record:'source'}]);

const installation=measurement('港には三つの窓口があります。最初に一つだけ直して様子を見てから、残りにも新しい部品を入れます。棚に置いた包みの数ではなく、いま使う版を全部確認しよう。',
 [['step','部品を替えた段階',{start:'部品を 棚に用意した',trial:'一つの窓口で替えて試した',all:'三つの窓口で替えて試した'}],
  ['check','その後に読んだ控え',{label:'棚にある部品の札',live:'各窓口で使っている部品の札'}]],({step,check})=>{
   const replaced={start:0,trial:1,all:3}[step];
   return [['新しい版を確かめられた窓口',check==='label'?'棚の札だけでは窓口の版は分からない':replaced+'か所'],
    ['終わる前にすること',step==='all'&&check==='live'?'三つの窓口で普段の時刻を読めたことも控える':'残りの窓口で実際に使う版を確認する']];
 },[{step:'start',check:'label'},{step:'trial',check:'live'},{step:'all',check:'live'}]);

export const workshopHarborRecovery={
 'workshop-review-authorized-assessment-records-and-retest-the-fixed-guard':changingConditions([assessment,guard]),
 'workshop-review-malware-alert-thresholds-using-synthetic-labeled-records':changingConditions([warning,staffing]),
 'workshop-restore-a-harbor-service-from-separately-protected-clean-copies':changingConditions([recover,verifyRestore]),
 'workshop-update-a-verified-ferry-component-and-check-all-installed-versions':changingConditions([component,installation]),
};
