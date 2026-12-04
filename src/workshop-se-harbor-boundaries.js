import { changingConditions, measurement, playEvents } from './workshop-measurements.js';

const stock={
 visitor:['旅人が時刻を読む道','誰でも入れる広場','出航の時刻'],
 clerk:['舟の係が名簿を預ける道','担当を確かめて開く棚','担当便の名簿'],
 copy:['時刻を広場へ写す道','係の棚から、誰でも見られる広場へ','出航の時刻だけ'],
};
const draw = measurement('港の図に、広場と係の棚が書かれています。札がどの道を通り、だれが見られる場所に届くか、三つの道に札を置こう。',
 [['path','図で確かめる道',Object.fromEntries(Object.entries(stock).map(([key,[label]])=>[key,label]))]],
 ({path})=>[['開ける場所',stock[path][1]],['この道で送るもの',stock[path][2]]],
 Object.keys(stock).map(path=>({path})));

const notices=[
 {path:'掲示へ向かう写し',note:'出航は11時',needed:true},
 {path:'掲示へ向かう写し',note:'旅人の名前',needed:false},
 {path:'係が残した昔の控え',note:'旅人の名前',needed:false},
];
const boundary=measurement('見回りの控えに、広場の写しへ旅人の名前まで残っていた、とあります。名前を出さないようにした後、前に作った控えの行方も調べよう。',
 [['shelf','調べる控え',{all:'広場へ出す写し。手直しする前',public:'必要な知らせだけを並べた、広場の新しい写し',history:'係が以前に使った控え'}]],
 ({shelf})=>{
  const seen=notices.filter(record=>shelf==='public'?record.needed:shelf==='all'?record.path.startsWith('掲示'):record.path.startsWith('係'));
  return [['控えに残っているもの',seen.map(record=>record.note).join('、')],
   ['このあと調べる場所',shelf==='history'?'前の控えの期限と、それを読める係':'広場に届く写しと、棚に残る控え']];
 },[{shelf:'all'},{shelf:'public'},{shelf:'history'}]);

const safeguards={
 none:['いつもの窓口のまま',0,45,.2,100],
 separate:['離れた棚の写しと照らし合わせる',7,65,.05,100],
 review:['今の窓口で点検を一つ増やす',4,55,.1,80],
};
const estimates=measurement('港の案内を守る支度に銅貨が要り、窓口でも待つことになります。三つの方法で、支度の費用と待つ時間、ひと年の損失の見積りを比べよう。',
 [['option','港で用意するもの',Object.fromEntries(Object.entries(safeguards).map(([key,[label]])=>[key,label]))]],
 ({option})=>{
  const [,cost,time,chance,loss]=safeguards[option];
  return [['支度で使う銅貨',cost+'枚'],['窓口で待つ時間',time+'秒'],
   ['ひと年の損失の見積り',chance*loss+'枚'],
   ['見積りの条件',Math.round(chance*100)+'％の可能性で'+loss+'枚を失う']];
 },Object.keys(safeguards).map(option=>({option})));
const storm=measurement('大雨までに別の棚の支度が間に合わないかもしれません。どこまで準備が済んだかと、旅人に今出せる案内を比べて、確かめ直す日を決めよう。',
 [['time','港の支度',{early:'大雨は明日。別の棚はまだ使えない',after:'支度が終わり、別の棚で控えを試せる'}],
  ['plan','旅人に出す案内',{wait:'今の窓口の知らせだけを出す',alternate:'現地の係の案内も別に出す'}]],
 ({time,plan})=>[
  ['今できること',time==='early'?(plan==='alternate'?'止まったときに別の案内を出し、評議会に期限を知らせる':'いつもの窓口が止まると案内がない'):
   '新しい棚で待つ時間と、止まった後に戻す手順を試せる'],
 ],[{time:'early',plan:'wait'},{time:'early',plan:'alternate'},{time:'after',plan:'alternate'}]);

const testControls=playEvents([{
 prompt:'広場と倉庫の境目に三つの道具を置きます。時刻だけを読める札、当番を確かめる窓口、変更を残す棚をどれだけそろえたか確認しよう。',
 controls:{public:'広場に時刻だけを置く',guard:'更新の前に今日の当番を確かめる',log:'変更の時刻と結果を、係の棚へ残す'},
 start:()=>({installed:[],note:'まだ道具を置いていない。'}),
 send(state,action){
  return {installed:[...new Set([...state.installed,action])],note:'道具を置きました。'};
 },
 read(state){
  return [['旅人が時刻だけを読めるか',state.installed.includes('public')?'できる':'時刻だけを読める札がない'],
   ['当番の更新を確かめられるか',state.installed.includes('guard')?'できる':'当番を確かめる窓口がない'],
   ['いつ直したかを調べられるか',state.installed.includes('log')?'できる':'変更を残す棚がない']];
 },
 checks:{'広場の知らせを確かめる':state=>state.installed.includes('public'),
  '当番の確認を試す':state=>state.installed.includes('guard'),
  '残した控えを試す':state=>state.installed.includes('log')},
},{
 prompt:'三つの道具を置いた窓口に、旅人、昨日の係、今日の係が来ました。時刻を読める人と、時刻を直せる人を変えて確かめよう。',
 controls:{guest:'今の時刻を読みたい旅人',old:'昨日までの当番',now:'今日の担当便の当番'},
 start:()=>({role:null,note:'まだ窓口に来た人はいません。'}),
 send(state,role){
  return {role,note:'来た人に合わせて札を確かめました。'};
 },
 read(state){
  const {role}=state;
  if(!role)return [['変更','まだ行っていない']];
  return [['広場に載った内容','舟の時刻だけ'],
   ['時刻の変更',role==='now'?'11時に変更した':'今の時刻を保った'],
   ['係が残した控え',role==='now'?'今日の当番が変更した時刻と結果':role==='old'?'断ったという結果':'名簿を渡さず時刻を知らせた'],
   ['別の日に行う試し','止まった後で同じように使えるか']];
 },
 checks:{'旅人が時刻を読めるか':state=>state.role==='guest',
  '昨日の当番は時刻を変えられるか':state=>state.role==='old',
  '今日の当番の変更が残るか':state=>state.role==='now'},
}]);

export const seHarborBoundaries={
 'workshop-build-a-threat-model-from-assets-trust-boundaries-and-verified-observations':changingConditions([draw,boundary]),
 'workshop-compare-ferry-safeguards-by-time-cost-and-remaining-risk':changingConditions([estimates,storm]),
 'workshop-trace-security-controls-to-requirements-and-check-rejected-and-allowed-actions':testControls,
};
