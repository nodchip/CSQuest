import {changingConditions,measurement,playEvents} from './workshop-measurements.js';

const dataParts={number:'便と予約を結びつける札の番号',contact:'便が止まったことを伝える手段',route:'その人の旅の道順の控え',address:'家の場所が分かる細かな絵'};
const capture={
 prompt:'渡し舟が休みになった時、その便を頼んだ人へ知らせます。四つの札のうち何を集めれば、便と旅人を間違えずに知らせられるでしょう。',
 controls:Object.fromEntries(Object.entries(dataParts).map(([id,label])=>[id,label+'を入れる・外す'])),
 start:()=>({selected:[]}),
 send(state,id){
  const selected=state.selected.includes(id)?state.selected.filter(item=>item!==id):[...state.selected,id];
  return {selected,note:selected.map(item=>dataParts[item]).join('、')||'どの札も残していない'};
 },
 read:({selected})=>[
  ['知らせが必要な予約が分かるか',selected.includes('number')?'予約した便と照らし合わせられる':'どの便の予約か分からない'],
  ['その人に知らせを送れるか',selected.includes('contact')?'決めた方法で知らせを届けられる':'送り先が分からない'],
  ['今回の知らせに使わない控え',selected.filter(id=>id==='route'||id==='address').map(id=>dataParts[id]).join('、')||'余分な控えはない']
 ],
 checks:{
  '連絡手段だけでは便が分からないことを試す':s=>s.selected.length===1&&s.selected.includes('contact'),
  '予約の札と一つの連絡手段で便の知らせを届ける':s=>s.selected.length===2&&s.selected.includes('number')&&s.selected.includes('contact')
 }
};
const finishContact=measurement('便が休みになった知らせは届きました。連絡の控えは、当番、案内係、帳面を使う別の人のうち誰が読めるようにしておくか選びます。新しい催しにも使えるか確かめよう。',
 [['point','帳面を調べる時',{working:'便が休みで連絡が必要',done:'知らせを終え、控えを置く期間も過ぎた',other:'別の催しの案内に使いたい'}],
  ['guard','控えの決まり',{wide:'誰でも読める棚に残す',limited:'担当だけが目的の期間に使い、過ぎたら消す'}]],({point,guard})=>[
  ['控えを読める人',guard==='wide'?'帳面を開いたどの係も読める':point==='working'?'連絡の当番だけ':'この用途で読める控えはない'],
  ['別の案内に送り先を使うとき',point==='other'?'使う理由と、その人への知らせを別に確認する':'今回の便と連絡のための控え']
 ],[{point:'working',guard:'wide'},{point:'working',guard:'limited'},{point:'done',guard:'limited'},{point:'other',guard:'limited'}]);
const contactScenes=[playEvents([capture]),changingConditions([finishContact])];
const contact={
 prompts:contactScenes.flatMap(scene=>scene.prompts),controls:stage=>contactScenes[stage].controls(0),
 start:stage=>contactScenes[stage].start(0),apply:(state,action,stage)=>contactScenes[stage].apply(state,action,0),
 complete:(stage,state)=>contactScenes[stage].complete(0,state),pending:(stage,state)=>contactScenes[stage].pending(0,state),
 view:(state,stage)=>contactScenes[stage].view(state,0)
};

const ids=(from,count)=>Array.from({length:count},(_,offset)=>from+offset);
const canceled=ids(1,27),reroute=ids(22,18);
const affected=new Set([...canceled,...reroute]);
const count=measurement('欠航を確かめられなかった札は27枚、代わりの便を頼めなかった札は18枚です。両方に名を控えた人を調べ、同じ人を何回数えるか替えてみよう。',
 [['tally','二つの窓口の帳面の合わせ方',{plus:'二つの帳面の人数をそのまま足す',one:'同じ印の旅人は一人として合わせる',both:'両方に名のある旅人を二つの帳面から除く'}]],({tally})=>{
  const overlap=reroute.filter(id=>canceled.includes(id)).length;
  const value=tally==='one'?affected.size:tally==='plus'?canceled.length+reroute.length:affected.size-overlap;
  return [['両方に名があった旅人',overlap],['この数え方で影響が出た人数',value]];
 },[{tally:'plus'},{tally:'one'},{tally:'both'}]);
const recovery=measurement('紙の窓口を開け、十四人は用を済ませたと返事をくれました。まだ確認できていない人と、帳面に載っていない人を分けよう。',
 [['desk','停止後の受け付け',{closed:'まだ紙の窓口がない',paper:'紙の窓口から十四人の返事がある'}],
  ['report','残す控え',{limited:'止まった窓口で確認した人だけ',open:'記録にない人の状況も不明と書く'}]],({desk,report})=>{
  const recovered=desk==='paper'?14:0;
  return [['用を済ませたと確認した人数',recovered],['確認した39人のうち、再開で解決できたか未確認',affected.size-recovered],
   ['帳面に載らなかった人',report==='open'?'この控えでは人数と遅れを把握できない':'この控えでは数えていない']];
 },[{desk:'closed',report:'limited'},{desk:'paper',report:'limited'},{desk:'paper',report:'open'}]);

const evidence=measurement('窓口の控えが別の場所へ回ったと知らせが届きました。見つけた時刻、控えが誰に関わるか、何人かを別々に調べ、誰へ何を伝えられるか確かめよう。',
 [['notes','帳面で分かったこと',{start:'いつ気付いたかだけ',partial:'資料の種類と分かった時刻',known:'資料、人数、分かった時刻と控えの置き場所'}],
  ['purpose','今用意する知らせ',{council:'港の評議会への知らせ',people:'控えに名がある人への知らせ'}]],({notes,purpose})=>{
  const ready=notes==='known';
  return [['ここで届ける相手',purpose==='council'?'評議会の担当':'控えに名があった人'],
   ['使える控え',notes==='start'?'時刻はあるが、誰の控えか分からない':notes==='partial'?'控えの種類と時刻は確認。人数は調査中':'分かった範囲で、影響を受ける記録を確認した'],
   ['書ける内容',ready?'分かった範囲を届け、調査中の項目は区別する':'確かめたことと、今から調べることに分ける']];
 },[{notes:'start',purpose:'council'},{notes:'partial',purpose:'council'},{notes:'known',purpose:'council'},{notes:'known',purpose:'people'}]);
const notifications=measurement('この控えは、港で決めた知らせの条件に当たります。影響を受ける人と評議会の担当では、必要な内容も受け取る場所も違います。',
 [['deliver','出した知らせ',{internal:'窓口の内輪の帳面に控えた',council:'評議会の担当に届けた',both:'評議会と本人に必要な内容を別々に届けた'}]],({deliver})=>[
  ['評議会への知らせ',deliver==='internal'?'まだ届いていない':'評議会の担当に届いた'],
  ['本人への知らせ',deliver==='both'?'本人向けの知らせも届いた':'控えに名がある人にはまだ届いていない']
 ],[{deliver:'internal'},{deliver:'council'},{deliver:'both'}]);

const scope=measurement('港の帳面を扱う練習は、架空の札が入った場所でだけ認められています。練習中に見慣れない札があったという控えを受け取りました。続けてよい範囲を確かめよう。',
 [['desk','控えに書かれた状況',{practice:'許された場所の架空の札だけ',actual:'商いに使う本物の名簿が混ざった可能性'}],
  ['action','練習をする人の次の行動',{continue:'練習の確認を続ける',pause:'そこで止め、時刻と起きたことを担当の窓口へ伝える'}]],({desk,action})=>[
  ['取り決めに沿うか',desk==='actual'&&action==='continue'?'認められた場所の範囲を越える':'取り決めの範囲に収まる'],
  ['より多くの札を知る必要があるか',action==='pause'?'名簿を書き写さず、場所と時刻を伝えられる':'目的と対象をもう一度確認する']
 ],[{desk:'practice',action:'continue'},{desk:'actual',action:'continue'},{desk:'actual',action:'pause'}]);
const followScope=measurement('係に伝えた後、直したかどうか聞かれました。前の練習の取り決めと、直した場所での今回の取り決めを読み、誰へ結果を返せるか確かめよう。',
 [['permission','手元の取り決め',{old:'最初の講習で使った場所だけの控え',current:'担当が新しく、確認できる場所と人を示した'}],
  ['report','結果を届ける先',{handler:'決められた担当窓口',all:'広場の全員に元の控えを配る'}]],({permission,report})=>[
  ['今の確認ができる範囲',permission==='current'?'今回、担当が示した対象だけ':'今回の確認の許しはまだ分からない'],
  ['控えの扱い',report==='handler'?'担当へ何が起きたかだけ伝える':'別の人の記録まで知られるおそれがある']
 ],[{permission:'old',report:'handler'},{permission:'current',report:'all'},{permission:'current',report:'handler'}]);

export const workshopHarborReports={
 'workshop-collect-only-the-contact-data-needed-for-a-ferry-cancellation':contact,
 'workshop-count-the-people-affected-by-a-harbor-outage-without-double-counting':changingConditions([count,recovery]),
 'workshop-turn-incident-reporting-rules-into-controls-and-check-missing-evidence':changingConditions([evidence,notifications]),
 'workshop-report-a-harbor-archive-weakness-within-the-agreed-scope':changingConditions([scope,followScope]),
};
