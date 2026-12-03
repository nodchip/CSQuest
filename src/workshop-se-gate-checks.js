import { changingConditions, measurement } from './workshop-measurements.js';

function testBooking({version,case:task}) {
 if(task==='saved')return [['前に受けた札を表示','印と便を読めた'],['新しい申込み','行わない']];
 const free=task==='busy'?0:1;
 const accepted=free>0;
 return [['受付の結果',accepted?'受け付けた':'満員で受け付けない'],['残席',accepted?free-1:free],
  ['次の案内',version==='new'&&!accepted?'次の便へ行く道を示す':'今の窓口の結果を示す']];
}
const regression = measurement('満員だったら次の便を知らせるよう、舟の窓口を直しました。空きのある時、満員の時、昨日の札を読んだ時の結果を、新旧の窓口で比べよう。',
 [['version','使う窓口',{old:'いつもの窓口',new:'次の便を知らせる窓口'}],
  ['case','窓口で試すこと',{available:'空き一席へ申し込む',busy:'満員の便へ申し込む',saved:'昨日の受付の控えを読む'}]],
 testBooking,[{version:'old',case:'available'},{version:'new',case:'available'},{version:'old',case:'busy'},
  {version:'new',case:'busy'},{version:'new',case:'saved'}]);
const guides={
 visible:['紙一枚で、何を用意し何を確かめるか読む',['満員の便を用意する','札を一枚渡す','残席0、受付なし、次の便を案内']],
 hidden:['用意と操作と期待する結果を、別々に役目だけ書いた紙に分ける',['用意の紙を開く','操作の紙を開く','結果の紙を開く']],
};
const notes = measurement('受け継ぐ係が満員の場面を試せるよう、控えの書き方を二通り用意しました。何を渡し何を読むかを調べるために、いくつの紙が必要か比べよう。',
 [['notes','控えの渡し方',Object.fromEntries(Object.entries(guides).map(([key,[label]])=>[key,label]))]],
 ({notes})=>[['目の前に読める手順',guides[notes][1].join(' → ')],
  ['指示から調べ直す紙',notes==='visible'?'ない':'準備・操作・結果に分かれた三枚']],
 Object.keys(guides).map(notes=>({notes})));

const visitors=[
 {name:'ミナ',reading:10,local:true},{name:'カイ',reading:16,local:true},
 {name:'ナズナ',reading:26,local:true},{name:'アサ',reading:18,local:false},{name:'セイ',reading:28,local:false},
];
const usability = measurement('案内を初めて使う五人に次の舟を見つけてもらいました。道の目印がある案内と、便の名前だけの案内を替え、助けを借りず辿り着いた旅人を数えよう。',
 [['notice','旅人が読む案内',{old:'次の舟の名前だけ書く',new:'舟の名前と、桟橋への目印を並べて書く'}]],
 ({notice})=>{
  const independent=visitors.filter(({local,reading})=>local||(notice==='new'&&reading<20));
  return [['助けなしで舟を見つけた人数',independent.length+'人 / 5人'],
   ['一人で辿り着いた旅人',independent.map(({name})=>name).join('、')]];
 },[{notice:'old'},{notice:'new'}]);

const saved = measurement('港の帳面で、四人の受付を閉じてから読み直します。普通に閉じた日と、窓口の仕事が途中で止まった日で、印がいくつ読めたか、次に調べる札を比べよう。',
 [['exit','前に窓口を閉じた方法',{tidy:'受け付けた後、普通に閉じた',broken:'四人目の印を付ける手前で止まった'}]],
 ({exit})=>{
  const finished=[1,2,3,4].filter(number=>exit==='tidy'||number!==4);
  return [['読み直せた印',finished.join('、')],['受付を表示できた数',finished.length+'件 / 4件'],
   ['次に調べること',exit==='tidy'?'同じ四人の印が読めた':'四人目に、いつ印を返したか確認する']];
 },[{exit:'tidy'},{exit:'broken'}]);

const samples={
 rules:['空きが一席の時と満員の時に札を渡す','空きなら残席は0で受付済み。満員なら受付せず残席も0のまま'],
 speed:['同じ組の五人で返事までの時間を測る','9、10、10、11、13刻。真ん中は10刻'],
 permit:['担当の係と、担当外の係から変更を頼む','担当の係だけが帳面を直せた'],
 easy:['初めて来た五人に、舟の窓口まで行ってもらう','五人中三人が聞かずに窓口へ着いた'],
 steady:['窓口を閉じて開き直し、印の数を確かめる','受け付けた四件のうち三件を読めた'],
};
function testKit({record}) {
 const [,note]=samples[record];
 return [['この試しで得た記録',note],['この記録とは別に調べること',
  {rules:'初めて来た人が一人で舟へ向かえるか',speed:'担当外の係が変更できないか',
   permit:'混んだ時に待つ時間',easy:'止まった窓口を開き直す時に控えが残るか',steady:'初めての人が窓口まで来られるか'}[record]]];
}
function kit(prompt,keys){
 return measurement(prompt,
 [['record','読みたい試しの控え',Object.fromEntries(keys.map(key=>[key,samples[key][0]]))]],
 testKit,keys.map(record=>({record})));
}
const verification=kit('舟の受付の約束、返事を待つ時間、帳面を直せる係を調べたい。この三つの控えを開いてみよう。',['rules','speed','permit']);
const evaluation=kit('初めて来た人が窓口にたどり着けるかと、翌日に帳面を開き直せるかを知りたい。どの試しで、何を読めるか比べよう。',['easy','steady']);

export const seGateChecks={
 'workshop-keep-regression-checks-readable-while-the-gate-rules-change':changingConditions([regression,notes]),
 'workshop-compare-usability-and-reliability-evidence-for-a-ferry-notice':changingConditions([usability,saved]),
 'workshop-select-different-tests-for-contracts-speed-and-authorized-access':changingConditions([verification,evaluation]),
};
