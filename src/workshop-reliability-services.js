import {changingConditions,measurement} from './workshop-measurements.js';

const showPct = n => (100*n).toFixed(2)+'%';
const logs={morning:[[30,2,'wick']],market:[[30,2,'wick'],[50,3,'hinge'],[20,5,'wick']]};
const readLog=measurement('川辺で道を知らせる灯りの点検記録が、三つの期間に分かれています。最初の記録だけ読む場合と、三つを合わせる場合で、停止回数と灯りを使えた時間を比べましょう。',
 [['period','読む控え',{morning:'最初の期間だけ',market:'三つの期間を合わせる'}]],({period})=>{
  const entries=logs[period],on=entries.reduce((hours,[lit])=>hours+lit,0),off=entries.reduce((hours,[,dark])=>hours+dark,0);
  return [['止まった回数',entries.length],['灯っていた時間',on],['消えていた時間',off],
   ['停止一回あたりに灯っていた時間',(on/entries.length).toFixed(1)],
   ['記録した全時間のうち灯っていた割合',showPct(on/(on+off))]];
 },[{period:'morning'},{period:'market'}]);

const repairLog=measurement('昼と夜に止まった原因を灯り係が調べました。帳面の各行を別の原因と数える場合と、実物を調べて直す場合を比べよう。',
 [['part','先に直す所',{hinge:'蓋を押さえる蝶番',wick:'二回とも消えた芯'}]],({part})=>{
  const left=logs.market.filter(([, ,why])=>why!==part);
  return [['同じ状態で再び試すと止まった回数',left.length],['今回まだ調べる箇所',part==='hinge'?'火が消える芯':'閉じた蓋の蝶番'],
   ['今回の点検で次に止まる時刻が分かるか','時刻は分からない']];
 },[{part:'hinge'},{part:'wick'}]);

const fallbackNames={hold:'復旧を待ってもらう',sign:'日時つきの確認済みの板を係が開く',guess:'前の板の開通をそのまま出す'};
const requirements=measurement('灯りの絵を見に来た人と、道が通れるか確かめたい人が集まりました。閉門の知らせが取れないとき、どの案内を何分で渡せるでしょう。',
 [['purpose','来た人の用事',{art:'記念の絵を見る',route:'閉門の知らせを見る'}],
  ['demand','来場者',{few:'いつもの朝',crowd:'祭りの混雑'}],
  ['fallback','板が止まったとき',fallbackNames]],({purpose,demand,fallback})=>{
  const minutes=(demand==='crowd'?3:1)+({hold:10,sign:1,guess:0}[fallback]);
  const picture=purpose==='art',wrong=!picture&&fallback==='guess';
  const satisfies=(!wrong&&minutes<=(picture?15:4));
  return [['受け取るまでの時間',minutes+'分'],['旅人へ届く内容',picture?'記念の絵':wrong?'閉まった門を開通と案内':'確認した閉門の知らせ'],
   ['用事で決めた期限',picture?'15分':'4分'],['期限と内容の約束',satisfies?'両方を守れた':'守れなかった']];
 },[{purpose:'art',demand:'few',fallback:'hold'},{purpose:'route',demand:'crowd',fallback:'hold'},{purpose:'route',demand:'crowd',fallback:'guess'},{purpose:'route',demand:'crowd',fallback:'sign'}]);

const requirementTests=measurement('案内を開いた回だけ控えても、何人に届かなかったか分かりません。係に見せる帳面に、待った人や、案内が不明だった回も入れて確かめよう。',
 [['record','残す帳面',{wins:'間に合った人の分だけ',all:'頼んだ人、間に合った人、案内が得られなかった人'}],
  ['crowd','受付の場面',{fair:'混雑した祭り',quiet:'いつもの朝'}]],({record,crowd})=>{
  const customers=crowd==='fair'?24:8,served=crowd==='fair'?19:8;
  return [['間に合った人',served],['受付に来た人',record==='wins'?'帳面にない':customers],
   ['案内に間に合わなかった人',record==='wins'?'この帳面からは分からない':customers-served]];
 },[{record:'wins',crowd:'fair'},{record:'all',crowd:'fair'},{record:'all',crowd:'quiet'}]);

const checkDefect=measurement('満員の時に北の入口は札を残さず、南の入口は場所がなくても札を残してしまいます。満員かどうかと、どの入口から試すかを替えよう。',
 [['door','使う入口',{north:'北の入口',south:'南の入口'}],
  ['places','空き具合',{room:'空き一席',full:'満員'}],
  ['rule','受付の約束',{old:'入口ごとに確認',shared:'両方の入口で同じ空きの条件'}]],({door,places,rule})=>{
  const reserved=places==='room'||door==='south'&&rule==='old';
  return [['札を残したか',reserved?'予約札を残した':'満員を伝え、札を残さなかった'],
   ['残っている場所と予約札が合うか',places==='full'&&reserved?'場所がないのに予約札が増えた':'空きと予約札が合った']];
 },[{door:'north',places:'room',rule:'old'},{door:'north',places:'full',rule:'old'},{door:'south',places:'full',rule:'old'},{door:'south',places:'full',rule:'shared'}]);

const oldMarks=measurement('直した次の日、前の帳面にある無効な札が残っていました。新しい帳面だけを試した場合と、届いた古い帳面を直した台で読む場合を比べよう。',
 [['record','試す帳面',{new:'今日から使い始めた帳面',old:'満員の時の無効な札がある帳面'}],
  ['repair','残す修理',{code:'新しい受付の決まりだけ',data:'古い札も確認して、無効な予約を取り消す'}]],({record,repair})=>{
  const affected=record==='old'&&repair==='code';
  return [['一席と予約札を照合した結果',affected?'一席に二枚の予約札':'一席に一枚の予約札'],
   ['次の試験に残す条件',record==='old'?'以前の帳面を読んだ場合':'今日の帳面で受けた場合']];
 },[{record:'new',repair:'code'},{record:'old',repair:'code'},{record:'old',repair:'data'}]);

const reserve=measurement('案内板は1,000回に999回、時間内に返事をする約束です。窓口の混み方を替え、返事の遅れと、閉まった道を誤って通れると伝えた回数を数えよう。',
 [['load','調べる帳面',{large:'1万回の帳面、遅れ9回',small:'1,000回の帳面、遅れ2回'}],
  ['answer','閉門を確かめられなかったとき',{unknown:'分からないことを伝える',open:'開通と書く'}]],({load,answer})=>{
  const total=load==='large'?10000:1000,late=load==='large'?9:2,max=Math.floor(total/1000);
  return [['時間内の返事の約束で許せる遅れ',max],['決めた時間までに返事がなかった回数',late],
   ['時間内に返事をする約束',late<=max?'約束の範囲内':'約束を超えた'],
   ['閉まった道を開通と伝えた回数',answer==='open'?1:0]];
 },[{load:'large',answer:'unknown'},{load:'large',answer:'open'},{load:'small',answer:'unknown'}]);

const safeNotice=measurement('橋の係と連絡が取れません。表示には、確認済みの迂回路が残る場合と、古い橋の札しかない場合があります。旅人にどう伝わるか試そう。',
 [['copy','手元の札',{known:'係が当日確認した迂回路',old:'前日の橋の知らせだけ'}],
  ['posting','出す知らせ',{safe:'確かめたことと不明なことを分ける',guess:'手元にある札を今日の開通として出す'}]],({copy,posting})=>{
  const route=copy==='known';
  return [['旅人が読む案内',posting==='guess'?(route?'迂回路に加え、閉まった橋も通れると誤って表示':'閉まった橋が通れると誤って表示'):
   route?'確認済みの迂回路を案内':'橋の状況は分からないと案内'],
   ['橋の状況を確かめていないまま開通と出すか',posting==='guess'?'出す':'出さない']];
 },[{copy:'known',posting:'safe'},{copy:'old',posting:'guess'},{copy:'old',posting:'safe'}]);

export const workshopReliabilityServices={
 'workshop-calculate-observed-failure-frequency-and-availability-from-a-service-log':changingConditions([readLog,repairLog]),
 'workshop-set-reliability-requirements-for-a-souvenir-display-and-route-information':changingConditions([requirements,requirementTests]),
 'workshop-reduce-defects-through-requirements-review-tests-and-operational-feedback':changingConditions([checkDefect,oldMarks]),
 'workshop-distinguish-a-service-failure-budget-from-preventing-critical-errors':changingConditions([reserve,safeNotice]),
};
