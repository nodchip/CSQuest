import { changingConditions, measurement } from './workshop-measurements.js';

const manifests={empty:[],loaded:[3,4]};
function total(cargo,edition) {
  if(edition==='old'&&!cargo.length)return null;
  if(edition==='tidy')return cargo.reduce((sum,weight)=>sum+weight,0);
  let sum=0;
  for(const weight of cargo)sum+=weight;
  return sum;
}
function showTotal(value) { return value===null?'答えを出せない':value+'石'; }

const cases = measurement('帳面の荷物がなく、合わせた重さが分からないと窓口で言われました。先にどんな答えが欲しいかを決め、古い道具に二枚の帳面を渡そう。',
 [['cargo','確かめる帳面',{empty:'荷物が一つもない帳面',loaded:'重さ3石と4石の荷物がある帳面'}]],
 ({cargo})=>{
  const weights=manifests[cargo];
  return [['欲しい合計',cargo==='empty'?'0石':'7石'],['古い道具で読めた合計',showTotal(total(weights,'old'))]];
 },[{cargo:'empty'},{cargo:'loaded'}]);

const versions = measurement('合計を0から数え始めるように直した道具と、その後に書き方だけを整理した道具を並べました。両方の帳面を三つの道具に渡して、いつもの合計を保てたか確認しよう。',
 [['edition','合計を出す道具',{old:'修理前の道具',fixed:'0から数え始める道具',tidy:'直してから書き方を整理した道具'}]],
 ({edition})=>{
  const results=Object.values(manifests).map(cargo=>total(cargo,edition));
  const passed=results.filter((result,index)=>result===[0,7][index]).length;
  return [['空の帳面と荷物入りの答え',results.map(showTotal).join('、')],
   ['欲しい合計が出た帳面',passed+' / 2冊']];
 },[{edition:'old'},{edition:'fixed'},{edition:'tidy'}]);

const counts = {'2':'2箱','4':'4箱','0':'0箱','2.5':'2箱半','5':'5箱'};
function intake(amount, oldest=4) {
  if(!Number.isInteger(amount)||amount<1)return {reply:'1箱以上の、半端のない数で頼んでほしい',remaining:oldest,ticket:0};
  if(amount>oldest)return {reply:'空いている場所が足りない',remaining:oldest,ticket:0};
  return {reply:'申込札に印を押した',remaining:oldest-amount,ticket:1};
}
const countsField=['amount','頼まれた荷物の数',counts];
const count = measurement('荷物置き場には4箱分の空きがあります。まず数を確かめ、受け付けた場合だけ空きを減らします。五つの札を一枚ずつ渡してみよう。',
 [countsField],({amount})=>{
  const {reply,remaining,ticket}=intake(Number(amount));
  return [['係の返事',reply],['残っている置き場',remaining+'箱分'],['追加された控え',ticket+'枚']];
 },['2','4','0','2.5','5'].map(amount=>({amount})));

const snapshot = measurement('申込の返事を出してから、同じ日を記した帳面を閉じて開き直します。受け付けた札と返した札で、どの控えが残るか調べよう。',
 [['amount','渡した申込札',{'2':'2箱と書いた札','5':'5箱と書いた札'}],
  ['when','見る時',{now:'返事が出た直後',reopen:'帳面を開き直した後'}]],
 ({amount,when})=>{
  const {remaining,ticket}=intake(Number(amount));
  return [['見る場所',when==='now'?'受け付けをした机':'開き直した帳面'],
   ['帳面に残った置き場',remaining+'箱分'],['申込の控え',ticket+'枚']];
 },[{amount:'2',when:'now'},{amount:'2',when:'reopen'},{amount:'5',when:'reopen'}]);

const labels = {note:'旅人の言葉を掲示に載せる',search:'届け先の名前で棚を探す',change:'届け先を直す'};
const writes = measurement('旅人の言葉を見たまま掲示に出す、名前の札から届け先を探す、台帳を直す。三つの仕事を窓口で切り替え、普通の札がどう扱われるか試そう。',
 [['task','行う仕事',labels]],
 ({task})=>[['窓口に渡した札','「川べりの花屋」'],
  ['札を受け取った道具の動き',{note:'掲示に「川べりの花屋」と文字で出した',search:'名前が一致した届け先が1件見つかった',
    change:'誰が直しに来たか、先に窓口で確認する'}[task]]],
 Object.keys(labels).map(task=>({task})));
const roles = measurement('届け先を変えてほしいという札が二枚届きました。係は数え間違いや空欄も先に確かめて、必要な時にだけ正式の帳面を変えます。',
 [['role','札を出した人',{visitor:'まだ照合していない旅人',official:'訂正を担当する係'}],
  ['card','札に書いてあること',{valid:'新しい届け先の名前がそろっている',empty:'新しい届け先が空欄'}]],
 ({role,card})=>{
  const accepted=role==='official'&&card==='valid';
  return [['正式な帳面の変更',accepted?'照合した届け先を1件直した':'元のまま'],
   ['案内',accepted?'変更した届け先を確かめる':card==='empty'?'届け先にする名前を確かめる':'担当する係に確認を頼む']];
 },[{role:'visitor',card:'valid'},{role:'official',card:'empty'},{role:'official',card:'valid'}]);

const blocked = new Error('受付の道具が止まった');
function runDesk(state, safe) {
  const notes=['次の係から帳面を借りた'];
  let reply;
  try {
    if(state==='stop')throw blocked;
    reply=state==='full'?'満員。別の便を案内した':'札に受け付けの印を押した';
    if(!safe)notes.push('帳面を返した');
  } catch (error) {
    if(error!==blocked)throw error;
    reply='結果を確認できない。係に調べてもらう';
    notes.push('止まった時刻と作業を係に伝えた');
  } finally {
    if(safe)notes.push('帳面を返した');
  }
  return [['旅人へ返した言葉',reply],['係の控え',notes.join(' → ')],
   ['次の係が帳面を使えるか',notes.at(-1)==='帳面を返した'?'使える':'帳面が戻っていない']];
}
const condition=['state','窓口で起きたこと',{open:'空きがあり、受け付けた',full:'すべての席が埋まっている',stop:'帳面を開いたあと道具が止まった'}];
const release = measurement('一回の申込で帳面を借り、次の係へ返します。空席がある、満員、窓口の道具が止まった。三つの場合に、返事と帳面がどうなるか確かめよう。',
 [condition],({state})=>runDesk(state,true),[{state:'open'},{state:'full'},{state:'stop'}]);

const rules = measurement('帳面を返す約束を、いつもの仕事の終わりに書いた係と、どの終わり方でも返すようにした係がいます。仕事が止まった後、次の係が帳面を開けるか見よう。',
 [['plan','帳面を返す決まり',{after:'いつもの仕事の終わりだけ返す',always:'仕事が止まっても最後に返す'}],condition],
 ({state,plan})=>runDesk(state,plan==='always'),
 [{plan:'after',state:'open'},{plan:'after',state:'stop'},{plan:'always',state:'stop'}]);

export const ferryOfficePractice = {
 'workshop-add-a-failing-empty-manifest-test-before-fixing-a-total':changingConditions([cases,versions]),
 'workshop-validate-a-pickup-count-before-making-a-persistent-change':changingConditions([count,snapshot]),
 'workshop-separate-user-text-from-its-interpreter-and-protect-managed-records':changingConditions([writes,roles]),
 'workshop-catch-a-reservation-error-and-release-the-desk-in-every-case':changingConditions([release,rules]),
};
