import {changingConditions,measurement} from './workshop-measurements.js';

const notes={count:100836,people:610,items:9742};
const inventory=measurement('祭りの上演を勧めるために、感想札の控えを開きます。個別に前の感想を読める範囲と、外へ出しても困らないまとめを選ぼう。',
  [['use','今したいこと',{guide:'同じ人の前の感想を、係だけで参照する',report:'全体の感想札の数を知らせる',represent:'来なかった人も含めた村の好みを知る'}]],({use})=>{
    const {count,people,items}=notes;
    return [['この帳面にあるもの',count+'枚の感想、'+people+'人、'+items+'題'],
      ['何が分かるか',use==='guide'?'同じ人の印のついた感想がたどれる':use==='report'?'個別の感想を出さず全体を報告できる':'祭りに来ない人の好みは記録がない']];
  },[{use:'guide'},{use:'report'},{use:'represent'}]);
const publicBoard=measurement('舞台のまとめを広間の掲示板に出します。見た人が一人しかいない演目で、感想がその人のものだと分かる掲示にしないよう考えよう。',
  [['scope','掲示のまとめ方',{list:'来た人の印と感想を並べる',small:'演目ごとに一人分でも数を出す',wide:'人数の足りる演目をまとめて出す'}]],({scope})=>{
    return [['一人の感想がそのまま見えるか',scope==='list'?'札の印からそのまま見える':scope==='small'?'一人の演目は感想が絞れる':'人数の足りない演目は詳しく出さない']];
  },[{scope:'list'},{scope:'small'},{scope:'wide'}]);
const population=measurement('常連さんの札を保管することになりました。この帳面がどんな来場者の感想を集めたものか、知りたい人に合わせて調べよう。',
  [['visitor','調べたい人',{regular:'何度も演目を評価した人',new:'初めて来た人',identity:'どの村の人か'}]],({visitor})=>{
    return [['この資料で分かること',visitor==='regular'?'参加者はそれぞれ20枚以上評価している':
      visitor==='new'?'初めての人の記録を代表していない':'住んでいる村などは載っていない']];
  },[{visitor:'regular'},{visitor:'new'},{visitor:'identity'}]);

const records=[
  {place:'river',time:'day',total:40,blurry:2,errors:2},{place:'river',time:'night',total:16,blurry:4,errors:3},
  {place:'hill',time:'day',total:12,blurry:4,errors:2},{place:'hill',time:'night',total:8,blurry:6,errors:3},
];
const filterSamples=measurement('案内板に残った絵を点検します。書き直しが必要なぼやけた絵を外すと、どの村の記録が多く減るでしょう。',
  [['place','調べる村',{river:'川辺',hill:'丘'}],['select','残す見取り図',{all:'届いた見取り図を全部',sharp:'くっきりした見取り図だけ'}]],({place,select})=>{
    const rows=records.filter(r=>r.place===place);
    return [['元の見取り図',rows.reduce((s,r)=>s+r.total,0)],['残った見取り図',rows.reduce((s,r)=>s+r.total-(select==='sharp'?r.blurry:0),0)]];
  },[{place:'river',select:'all'},{place:'river',select:'sharp'},{place:'hill',select:'sharp'},{place:'hill',select:'all'}]);
const filterTrials=measurement('案内板が間違った回数に加え、何枚の絵を調べたかも書きます。時間や村を分けると、分母がいくつになるか比べよう。',
  [['span','数える場所',{all:'両方まとめて',hill:'丘だけ'}],['time','絵が来た時刻',{all:'昼と夜',night:'夜だけ'}]],({span,time})=>{
    const rows=records.filter(r=>(span==='all'||r.place===span)&&(time==='all'||r.time===time));
    const n=rows.reduce((s,r)=>s+r.total,0),errors=rows.reduce((s,r)=>s+r.errors,0);
    return [['間違いと調べた数',errors+'／'+n],['間違った割合',(100*errors/n).toFixed(1)+'%']];
  },[{span:'all',time:'all'},{span:'hill',time:'all'},{span:'hill',time:'night'}]);
const brief=measurement('結果を町へ届けます。八枚しかない丘の夜の絵には、当番の名前もあります。届け先に合わせて何が必要か調べよう。',
  [['view','町に出す資料',{all:'一枚ずつの絵と当番名',totals:'時間や村を分けたまとめ、小さい区分は近い区分とまとめる',one:'全部の合計だけ'}]],({view})=>{
    return [['当番名が出るか',view==='all'?'当番名が見える':'名前は見えない'],['条件の違いが分かるか',view==='one'?'違いが合計に隠れる':view==='totals'?'小さい区分をまとめたことを添える':'絵に記した条件が見える']];
  },[{view:'all'},{view:'totals'},{view:'one'}]);

const terms={
   freely:{name:'作者名と元の写しを示せば回覧できる絵',credit:true,repeat:false,fee:true},
   same:{name:'回覧にも同じ約束を添える記録',credit:true,repeat:true,fee:false},
   private:{name:'中身の見える職人用の型、持ち出しは要確認',credit:true,repeat:true,fee:false},
};
const options=Object.fromEntries(Object.entries(terms).map(([id,item])=>[id,item.name]));
const readTerms=measurement('絵、寄り合いの記録、職人の型には別々の約束が添えてあります。使う品を替えて、どの札を確かめることになるか見よう。',
  [['item','確かめる品',options]],({item})=>{
    const r=terms[item];
    return [['作者や元の写しを添えるか',r.credit?'添える':'不要'],
      ['外へ持ち出すとき',item==='private'?'職人に別途確かめる':r.repeat?'同じ約束を添える':'作者名と元の写しを示す']];
  },[{item:'freely'},{item:'same'},{item:'private'}]);
const theFair=measurement('広間で無償で見せる場合と、祭りで代金をとる場合を比べます。品ごとの約束を確かめ、何の返事を待てばよいか調べよう。',
  [['item','配りたい品',options],['offer','配り方',{show:'広間で無償で回覧',sell:'代金をとる祭りで配る'}]],({item,offer})=>{
    return [['先に連絡が必要か',item==='private'||offer==='sell'&&!terms[item].fee?'作者や元の持ち主に確認する':'書かれている条件を添えて回覧できる']];
  },[{item:'freely',offer:'show'},{item:'freely',offer:'sell'},{item:'same',offer:'sell'},{item:'same',offer:'show'},{item:'private',offer:'show'}]);
const listComponents=measurement('箱には絵、学びに使った記録、職人から借りた型が入っています。使った物を記した札と、今度回覧する物を書いた札を分けます。回覧する物を替えて確かめよう。',
  [['share','箱に入れて渡すもの',{picture:'絵だけ',source:'絵と寄り合いの記録',tool:'絵と職人の型'}]],({share})=>{
    const copying=share==='source',handingTool=share==='tool';
    return [['今度の回覧に添えるもの',copying?'絵の作者名と記録の約束':handingTool?'絵の作者名、型は持ち出しを確認':'絵の作者名と元の写し'],
      ['こしらえる際に参照したもの','絵、記録、職人の型']];
  },[{share:'picture'},{share:'source'},{share:'tool'}]);

export const workshopRecordsAndTerms={
  'workshop-read-real-recommender-data-with-privacy-and-coverage-in-mind':changingConditions([inventory,population,publicBoard]),
  'workshop-explain-fairness-and-privacy-from-sampling-through-reporting':changingConditions([filterSamples,filterTrials,brief]),
  'workshop-check-data-and-model-license-conditions-before-using-or-sharing-them':changingConditions([readTerms,theFair,listComponents]),
};
