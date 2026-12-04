import { changingConditions, measurement } from './workshop-measurements.js';

const deliveryOptions={
 private:['決まった相手に便を出す','受け取った人だけが読める。続きは相手からの便を待つ'],
 meeting:['皆が同じ時刻に広間で話す','その場で聞き返せる。夜の当番は来られない'],
 board:['翌朝も見られる掲示を出す','後から来た人も読める。元の話を各人に聞く方法も要る'],
};
const delivery=measurement('遠くで暮らす仲間と祭りの日を決めています。昼に働く人、広間で聞き返したい人、あとで決まりを読みたい人に届く方法を比べよう。',
 [['way','一緒に使う方法',Object.fromEntries(Object.entries(deliveryOptions).map(([key,[label]])=>[key,label]))]],
 ({way})=>[['届き方',deliveryOptions[way][1]]],Object.keys(deliveryOptions).map(way=>({way})));

const notices=[
 {id:'会の誘い',district:'中央',age:1,replies:12,urgent:false},
 {id:'市場の飾り',district:'中央',age:3,replies:10,urgent:false},
 {id:'西門の通行止め',district:'西',age:4,replies:2,urgent:true},
 {id:'東の渡し場の休み',district:'東',age:2,replies:1,urgent:true},
];
const orders={
 newest:(a,b)=>a.age-b.age,replies:(a,b)=>b.replies-a.replies,
 urgent:(a,b)=>Number(b.urgent)-Number(a.urgent)||a.age-b.age,
};
const leading=(sort)=>notices.toSorted(orders[sort]).slice(0,2);
const visibleNotices=measurement('一度に読める知らせは掲示の先頭二枚です。新しい順と返事の多い順で、どの地区の知らせが見えるか調べよう。',
 [['order','上に並べる決まり',{newest:'新しい順',replies:'返事が多い順',urgent:'閉まった場所の案内を先に置く'}]],
 ({order})=>{
  const shown=leading(order);
  return [['先頭の二枚',shown.map(notice=>notice.id).join('、')],['先頭に出た地区',Array.from(new Set(shown.map(notice=>notice.district))).join('、')]];
 },Object.keys(orders).map(order=>({order})));
const notes={north:'北の道は雪が深い',south:'南の道は細い荷車なら通れる',central:'広間は昼から開く'};
const summaries={
 short:['north','central'],trace:['north','south','central'],copied:['south','central'],
};
const compareSummary=measurement('会に来られなかった旅人へ、話の要点を送ります。三つのまとめを元の帳面と比べ、どの地区の話が落ちたか見つけよう。',
 [['summary','渡すまとめ',{short:'雪の北道と広間を知らせる短い文',trace:'元の発言の札を添えた三つの案内',copied:'南道と広間の二つを写した文'}]],
 ({summary})=>{
  const visible=summaries[summary];
  return [['読める話',visible.map(id=>notes[id]).join('、')],['落ちた話',Object.keys(notes).filter(key=>!visible.includes(key)).map(key=>notes[key]).join('、')||'なし'],
   ['元の札を同時に開けるか',summary==='trace'?'開ける':'このまとめからは戻れない']];
 },Object.keys(summaries).map(summary=>({summary})));

const villageTrials={fromNew:{switch:15,keep:10},fromPopular:{switch:11,keep:11}};
const study=measurement('町の掲示を試した日の控えです。別の順に替えた組と、同じ順を続けた組のうち、試す前の順がそろう組を比べよう。',
 [['groups','まとめて読む控え',{fromNew:'二組とも最初は新しい順',fromPopular:'二組とも最初は返事の多い順',mixed:'最初の順が違う二組'}]],
 ({groups})=>{
  if(groups==='mixed')return [['比べられる条件','最初の順が違い、替えたことだけの差かは分からない']];
  const {switch:changed,keep}=villageTrials[groups];
  return [['順を替えた組が見つけた件数',changed+'件'],['順を続けた組が見つけた件数',keep+'件'],['この控えで見えた差',changed-keep+'件']];
 },[{groups:'fromNew'},{groups:'fromPopular'},{groups:'mixed'}]);
const measures=[
 {district:'中央',opened:12,found:8,understood:7},{district:'西',opened:6,found:2,understood:1},{district:'東',opened:6,found:3,understood:2},
];
const scores=measurement('町の人が通行止めを見つけ、別の道を選べるか調べます。三つの数を地区別に比べよう。',
 [['result','比べる数',{opened:'掲示を開いた人数',found:'通行止めの札を見つけた人数',understood:'別の道を選べた人数'}]],
 ({result})=>measures.map(row=>[row.district,row[result]+'人']),[{result:'opened'},{result:'found'},{result:'understood'}]);
const problems={
 oldRoad:['古い札を読み、閉まった道へ行った人','見た札の時刻と、当日の通行止めの控えを照らす'],
 insults:['名指しでからかわれ、広間に来づらくなった人','見え方を変えられるか、事情を相談できる人がいるか確かめる'],
 wrongPay:['違う支払先の札を読んだ人','町が確かめた支払先を示し、違いを報告して訂正できるようにする'],
};
const review=measurement('見た知らせで困った人が三人来ました。道の札、広間の言葉、支払いの案内で、どの控えと相談先を用意するか考えよう。',
 [['case','相談に来た人',Object.fromEntries(Object.entries(problems).map(([key,[label]])=>[key,label]))]],
 ({case:kind})=>[['案内係がすること',problems[kind][1]]],Object.keys(problems).map(kind=>({case:kind})));
const readIt=measurement('新しい通行止めが出ました。どの順に並べた掲示でも、先頭に二つの急ぎの知らせが入っているか確かめよう。',
 [['order','掲示の順',{replies:'返事が多い順',urgent:'閉まった場所の札を先に置く'}]],
 ({order})=>{
  const shown=leading(order);
  return [['急ぎの二枚のうち出ている数',shown.filter(item=>item.urgent).length+'枚'],
   ['読める知らせ',shown.map(item=>item.id).join('、')]];
 },[{order:'replies'},{order:'urgent'}]);

export const guideNoticeExposurePlay={
 'guide-notice-exposure':changingConditions([delivery,visibleNotices,compareSummary,study,scores,review,readIt]),
};
