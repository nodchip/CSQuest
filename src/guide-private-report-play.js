import { changingConditions, measurement } from './workshop-measurements.js';
import { guideResponseCounts } from './guide-private-reports.js';
import { responsePairCount } from './aggregate-inference.js';

const relay=measurement('東から西へ、旅人の願いを伝えます。中の文を預かり係が読める封と、西の係だけが開ける封で、誰が読めるか調べよう。',
 [['seal','伝言の封',{stages:'預かり棚でも開いて、封じ直す',recipient:'預かり棚では封ごと渡し、西が開ける'}]],
 ({seal})=>[['東の係','手紙を書いたので分かる'],['預かり係',seal==='stages'?'開けて読める':'封を開けずに渡す'],
  ['西の係','鍵で開いて読める']],
 [{seal:'stages'},{seal:'recipient'}]);
const traces={
 bag:['封の付いた手紙が預かり棚を通る','外の宛先と、朝に手紙を預かった時刻'],
 hall:['西で開いた手紙を窓口で読む','西の係が読める。ほかの人に見えない場所で開く'],
 stored:['西で開いた手紙を手元の帳面に写す','帳面を読む許しは、封の鍵の許しと別に決める'],
};
const reading=measurement('西の係だけが封を開ける手紙が、預かり棚と窓口を通りました。開く前に見えることと、開いた後に気をつけることを比べよう。',
 [['record','手紙を見た場所',Object.fromEntries(Object.entries(traces).map(([key,[label]])=>[key,label]))]],
 ({record})=>[['その場所で残ること',traces[record][1]]],Object.keys(traces).map(record=>({record})));

const purposes={
 private:['西の係に、旅人ごとの用件が届く','相手の鍵を確かめ、本人の用件は封じて渡す'],
 group:['町には、東の入口を望む人のおおよその割合を出す','個人の願いは出さず、集めた札から割合を求める'],
 raw:['名前を消し、集計と一緒に一人ずつの答えを出す','小さな組では、名前を除いても人ごとの願いが見えることがある'],
};
const audiences=measurement('西の係には一人ずつの用件が必要です。町のみんなは、東の入口を望む人のおおよその割合を知りたいそうです。それぞれ何を届けるか考えよう。',
 [['purpose','伝える相手と内容',Object.fromEntries(Object.entries(purposes).map(([key,[label]])=>[key,label]))]],
 ({purpose})=>[['伝える時に気をつけること',purposes[purpose][1]]],Object.keys(purposes).map(purpose=>({purpose})));
const cards=measurement('四枚のうち一枚だけ、元の答えと反対を伝える札です。実際の願いが「はい」と「いいえ」の場合で、届く答えを全部数えよう。',
 [['truth','元の答え',{yes:'はい',no:'いいえ'}]],
 ({truth})=>{
  const {yes,no}=guideResponseCounts(truth);
  return [['届く答えが「はい」',yes+' / 4'],['届く答えが「いいえ」',no+' / 4']];
 },[{truth:'yes'},{truth:'no'}]);
const countBack=measurement('元が「はい」なら四枚のうち三枚、元が「いいえ」なら一枚が「はい」になります。届いた「はい」の割合を変えて、元の割合のおおよその値を調べよう。',
 [['seen','届いた「はい」の割合',{middle:'50％',high:'65％',low:'35％'}]],
 ({seen})=>{
  const ratio={middle:0.5,high:0.65,low:0.35}[seen];
  return [['元が「はい」の人の割合の目安',Math.round((ratio-0.25)/0.5*100)+'％'],['札を引くたび','届く数は揺れるので、元の割合は確定しない']];
 },[{seen:'middle'},{seen:'high'},{seen:'low'}]);
const repeated=measurement('同じ人について、一度だけ札を引く場合と、毎回引き直して二度届ける場合を比べます。「はい」だけが届く引き方を数えよう。',
 [['schedule','札を引く回数',{once:'一度だけ引く',twice:'別々に二度引く'}]],
 ({schedule})=>{
  const single=schedule==='once';
  const yes=single?guideResponseCounts('yes').yes:responsePairCount('yes','yes','yes');
  const no=single?guideResponseCounts('no').yes:responsePairCount('no','yes','yes'),denominator=single?4:16;
  return [['元が「はい」の時',yes+' / '+denominator],['元が「いいえ」の時',no+' / '+denominator],['出やすさの比',yes/no+'倍']];
 },[{schedule:'once'},{schedule:'twice'}]);

export const guidePrivateReportPlay={
 'guide-private-reports':changingConditions([relay,reading,audiences,cards,countBack,repeated]),
};
