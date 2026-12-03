import {changingConditions,measurement} from './workshop-measurements.js';
import {correlateStock,embeddedOrder,hostBinding,rowsForOrder,sumOrderRows} from './valley-program-query.js';
import {selectedAcidRules,readUncommittedTimeline,snapshotTimeline,staffTransactions} from './valley-transaction-rules.js';

const showRows=rows=>rows.length?rows.map(([id,amount])=>id+'の札 '+amount+'束').join('、'):'当てはまる札はない';
const amountOptions={two:'二束以上',six:'六束以上'};
const bind=measurement('配達係から、村と必要な束数の札が別々に届きます。二つの受け口にどちらの札を入れるか替えて、谷の帳面から何が返るか試そう。',
 [['order','村の札と、束数の札を置く場所',{swapped:'束数、村の順',matched:'村、束数の順',short:'村だけ置く'}],
  ['town','配達先',{A:'A村',B:'B村'}],['limit','薬草の束数',amountOptions]],({order,town,limit})=>{
  const count=limit==='two'?2:6,{args,rows}=hostBinding({swapped:0,matched:1,short:2}[order],town,count);
  return [['最初と次の受け口へ入った札',args.join('、')],['配達係に返った札',rows?showRows(rows):'二つ目がないので帳面を調べられない']];
 },[{order:'swapped',town:'A',limit:'two'},{order:'matched',town:'A',limit:'two'},
    {order:'matched',town:'B',limit:'two'},{order:'matched',town:'A',limit:'six'},{order:'short',town:'A',limit:'six'}]);

const countAll=measurement('返った札から、届ける薬草の束を数えます。最初の札だけ読む、札の枚数だけ数える、一枚ずつ束数を足す、の三通りを試そう。',
 [['order','頼まれたこと',{has:'A村の二束以上',empty:'A村の六束以上'}],
  ['read','返った札をどう扱うか',{first:'先頭の札だけ読む',sum:'一枚ずつ束数を足す',count:'札の枚数をそのまま数える'}]],({order,read})=>{
  const result=sumOrderRows(rowsForOrder('A',order==='has'?2:6),{first:0,sum:1,count:2}[read]);
  return [['読んだ札',showRows(result.taken)],['数えた結果',result.total],['何を数えたか',read==='count'?'読んだ札の枚数':'薬草の束']];
 },[{order:'has',read:'first'},{order:'has',read:'count'},{order:'has',read:'sum'},{order:'empty',read:'sum'}]);

const closing=measurement('台帳の受け口を借りたら、仕事の途中で返事が途切れても閉めて返します。閉める時を替え、読み終えた時と途中で止まった時を試そう。',
 [['when','受け口を閉める時',{early:'問い合わせの前に閉める',done:'読み終えた時だけ閉める',always:'終わった時も途中で止まった時も閉める'}],
  ['work','札を受け取る間',{normal:'最後の札まで届く',failed:'一枚目の後で途切れる'}]],({when,work})=>{
  const failed=work==='failed';
  return [['仕事の進み具合',when==='early'?'先に閉じたので札を頼めなかった':failed?'一枚目で止まった':'最後の札まで数えた'],
   ['受け口を返せたか',when==='done'&&failed?'閉めずに残ってしまった':'受け口は閉じた']];
 },[{when:'early',work:'normal'},{when:'done',work:'normal'},{when:'done',work:'failed'},
    {when:'always',work:'failed'},{when:'always',work:'normal'}]);

const named=measurement('別の配達係は、村の札にも束数の札にも、それぞれ同じ名を付けて渡します。名を文字どおりに読む場合と、その名の札を受け取る場合を試そう。',
 [['place','帳面係が使う札',{literal:'「村」という文字と、渡した束数の札',named:'受け取った村名と、受け取った束数',fixed:'受け取った村名と、いつも二束'}],
  ['minimum','その日必要な束数',{two:'二束以上',four:'四束以上',six:'六束以上'}]],({place,minimum})=>{
  const limit={two:2,four:4,six:6}[minimum],rows=embeddedOrder({literal:0,named:1,fixed:2}[place],'A',limit);
  return [['A村で頼んだ束数',limit],['返った札',showRows(rows)]];
 },[{place:'literal',minimum:'four'},{place:'fixed',minimum:'four'},{place:'named',minimum:'four'},
    {place:'named',minimum:'six'},{place:'named',minimum:'two'}]);

const villageList={all:'どこかの村にあれば、すべてに印を付ける',separate:'村を一つずつ取り、その村にある束を調べる',set:'四束以上がある村を先に集め、控えに載る村に印を付ける'};
const findVillages=measurement('一度に四束届けられる村にだけ印を付けます。どこかで薬草が見つかっただけで、他の村の札にも印が付かないように試してくれますか。',
 [['method','四束ある村をどう探すか',villageList],['ledger','帳面の状態',{active:'いつもの帳面',empty:'どの村にもまだ札はない'}]],({method,ledger})=>{
  const result=correlateStock({all:0,separate:1,set:2}[method],ledger==='empty');
  return [['印が付いた村',result.rows.map(([town])=>town).join('、')||'なし']];
 },[{method:'all',ledger:'active'},{method:'separate',ledger:'active'},{method:'separate',ledger:'empty'}]);

const listOnce=measurement('同じ四束の条件を、村ごとに見る方法と、印を付ける村の控えを先に作る方法で比べます。配達の札がない日も同じ村に印が付くでしょうか。',
 [['method','調べ方',{set:villageList.set,separate:villageList.separate}],
  ['ledger','帳面の状態',{active:'いつもの帳面',empty:'どの村にもまだ札はない'}]],({method,ledger})=>{
  const result=correlateStock(method==='set'?2:1,ledger==='empty');
  return [['印が付いた村',result.rows.map(([town])=>town).join('、')||'なし'],
   ['控えの使い方',method==='set'?'印を付ける村を先に集めた':'一つの村を決めるたびに、その村の札を確かめた']];
 },[{method:'set',ledger:'active'},{method:'separate',ledger:'active'},{method:'set',ledger:'empty'}]);

const protections={atomic:'途中で失敗した受け渡し',consistency:'在庫が足りない注文',isolation:'同時に書く二人',durability:'受け付けた直後の停止'};
const measures={atomic:0,consistency:2,isolation:3,durability:5};
const guard=measurement('台帳で困るところは一つではありません。受け渡しの途中、在庫不足、別の係の作業、受付が確かになった後を、用意した備えと比べよう。',
 [['case','試す出来事',protections],
  ['rules','台帳で決めること',{bare:'特に備えを決めない',safe:'失敗は戻し、在庫を調べ、重なる作業を整え、書き残してから知らせる'}]],({case:kind,rules})=>{
  const found=selectedAcidRules(rules==='safe'?[measures[kind]]:[]).find(item=>item.property===kind);
  return [['試したこと',protections[kind]],['台帳に残ったこと',found.protectedTrial.after]];
 },Object.keys(protections).flatMap(kind=>[{case:kind,rules:'bare'},{case:kind,rules:'safe'}]));

const readingRules={glance:'書きかけの札も読む',each:'読むたびに確かな札を探す',copy:'作業を始めた時の確かな控えを読む',order:'先に終えた人の作業と矛盾しないときに確定する'};
const uncertain=measurement('薬草は五束です。向こうの窓口で一束と書きかけ、あとで取り消しました。取り消される前、二人の係は何束を見たでしょう。',
 [['rule','帳面を読む決まり',{glance:readingRules.glance,each:readingRules.each}]],({rule})=>{
  const [first,mid,last]=readUncommittedTimeline(rule==='glance'?0:1);
  return [['初めに読んだ束数',first],['別の係が書きかけた間に読んだ束数',mid],['取り消した後に読んだ束数',last]];
 },[{rule:'glance'},{rule:'each'}]);

const repeat=measurement('薬草札に五束とありました。別の係が四束に直した後でも、同じ作業の中で前に読んだ数が見えるかを調べよう。',
 [['rule','帳面を読む決まり',{each:readingRules.each,copy:readingRules.copy}]],({rule})=>{
  const {quantities:[first,last]}=snapshotTimeline(rule==='each'?1:2);
  return [['初めの束数',first],['四束で確定した後の読み直し',last]];
 },[{rule:'each'},{rule:'copy'}]);

const range=measurement('三束以上の薬草を控えている間に、別の係がS4の札を足します。途中から新しい札が見える場合と、最初と同じ控えを見る場合を比べよう。',
 [['rule','帳面を読む決まり',{each:readingRules.each,copy:readingRules.copy,order:readingRules.order}]],({rule})=>{
  const {ranges:[first,next]}=snapshotTimeline({each:1,copy:2,order:3}[rule]);
  return [['先に見つけた札',first.join('、')],['S4の札を足した後に見つけた札',next.join('、')]];
 },[{rule:'each'},{rule:'copy'},{rule:'order'}]);

const stay=measurement('北と南の窓口で、二人とも相手は仕事中だと思い、自分が休憩に行こうとします。別々の札のどちらに早く名を書くかにかかわらず、窓口が空にならないか確かめよう。',
 [['rule','休憩を確かにする決まり',{copy:readingRules.copy,order:readingRules.order}]],({rule})=>{
  const result=staffTransactions(rule==='copy'?2:3);
  return [['確定した直後の窓口',result.beforeRetry.join('、')||'係が誰もいない'],
   ['引き止められた係',result.conflict?'南の係は確かめ直して持ち場に残る':'二人とも休憩が通った'],
   ['確かめ直した後の窓口',result.final.join('、')||'係が誰もいない']];
 },[{rule:'copy'},{rule:'order'}]);

export const valleyOrdersExperiments={
 'valley-program-query':changingConditions([bind,countAll,closing,named,findVillages,listOnce]),
 'valley-transaction-rules':changingConditions([guard,uncertain,repeat,range,stay]),
};
