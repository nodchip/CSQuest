import {changingConditions,measurement} from './workshop-measurements.js';
import {colorGrid} from './workshop-graphics-experiments.js';

const blue=[113,171,222],gold=[224,179,99],red=[217,111,93],dark=[39,50,64];
const routeChecks=[
  {group:'day',count:50,mismatches:[2,12,21,27,46]},
  {group:'hill',count:20,mismatches:[1,3,8,11,16,18]},
];
function examineRoutes({group}) {
  const rows=routeChecks.filter(row=>group==='all'||row.group===group);
  return rows.flatMap(row=>Array.from({length:row.count},(_,index)=>row.mismatches.includes(index+1)));
}

const routes=changingConditions([
  measurement('水晶の案内が門番の知らせと食い違うという声が届きました。帳面には昼に大通りを歩いた人と、夜に坂道を歩いた人の記録があります。ひとまとめにして数えたあと、場面ごとに数え直しましょう。',[
    ['group','照らし合わせる帳面',{all:'両方を合わせる',day:'昼の大通り',hill:'夜の坂道'}],
  ],settings=>{
    const rows=examineRoutes(settings);
    const wrong=rows.filter(Boolean).length;
    return [['照らし合わせた件数',rows.length],['食い違った件数',wrong],['食い違った割合',Math.round(100*wrong/rows.length)+'％']];
  },[{group:'all'},{group:'day'},{group:'hill'}],settings=>{
    const rows=examineRoutes(settings);
    return colorGrid(Array.from({length:70},(_,index)=>index>=rows.length?dark:rows[index]?red:blue),14,
      '一枠が一件。赤は門番の知らせと違う記録、青は同じ記録。件数と割合は下に表示します。',14);
  }),
  measurement('落石で坂道が閉まりました。水晶は朝のままの案内を出しています。門番が直せる場所を変えて、広場の札と水晶の両方を見比べましょう。',[
    ['contact','門番が直せる場所',{square:'広場の札だけ',both:'広場の札と水晶'}],
    ['check','作り手が照らし合わせる時刻',{day:'毎朝の開門時',night:'朝と夜の引き継ぎ時'}],
  ],({contact,check})=>[
    ['広場の札','坂道は通れない'],['水晶の案内',contact==='both'?'坂道は通れない':'坂道が使えると案内した'],
    ['作り手が閉鎖に気づくまで',check==='night'?'その夜の引き継ぎまで':'翌朝の開門まで'],
  ],[{contact:'square',check:'day'},{contact:'both',check:'day'},{contact:'both',check:'night'}]),
  measurement('水晶の案内は直りました。夜に水晶の灯りが消えたときにも、通れる道を知らせたいそうです。残す記録と分かれ道の札を変え、旅人と門番に何が残るかを確かめましょう。',[
    ['sign','分かれ道の札',{old:'朝の案内のまま',current:'門番が夜の案内に差し替える'}],
    ['register','あとで残す記録',{route:'道と時刻ごとの件数',person:'件数と、旅人別の通り道'}],
  ],({sign,register})=>[
    ['灯りが消えたあと',sign==='current'?'門番の札で迂回路を確かめられる':'札には閉まった坂道が出たまま'],
    ['場面ごとの件数','どちらの記録でも調べられる'],
    ['旅人を一人ずつ追える記録',register==='person'?'残る':'残らない'],
  ],[{sign:'old',register:'person'},{sign:'current',register:'person'},{sign:'current',register:'route'}]),
]);

const roles={keeper:'受付係',runner:'配達人',steward:'組合の帳面係'};
const duties={
  start:{owner:'steward',test:'家の人の名前がなくても受取人を見分けられるか',clear:'要らない欄を作る前に外せた',miss:'配達に要らない家の人の名前も集める'},
  work:{owner:'keeper',test:'受け取る人が変わったとき、渡す前に控えを直せるか',clear:'古い受取人の控えを渡す前に直せた',miss:'古い受取人の控えで配達を続ける'},
  end:{owner:'runner',test:'配達先を写した手元の控えを返せるか',clear:'持ち出した控えを引き取れた',miss:'持ち出した控えが残る'},
};
const authorized=changingConditions([
  measurement('受け取りの連絡帳を作ることになりました。組合の帳面係は記入欄を決め、受付係は受け取りの知らせを直し、配達人は控えを持ち出します。それぞれの場面に見張り役を置いて、頼んだ相手がその仕事をできるか確かめましょう。',[
    ['phase','帳面を使う時期',{start:'帳面を作る前',work:'配達を続ける間',end:'帳面を使い終えたあと'}],
    ['owner','確かめる人',roles],
  ],({phase,owner})=>{
    const duty=duties[phase];
    return [['確かめたいこと',duty.test],['結果',owner===duty.owner?duty.clear:duty.miss]];
  },[{phase:'start',owner:'runner'},{phase:'start',owner:'steward'},{phase:'work',owner:'keeper'},{phase:'end',owner:'runner'}],
  ({phase,owner})=>colorGrid(Object.entries(duties).map(([key,duty])=>key===phase?owner===duty.owner?blue:red:dark),
    3,'左から帳面を作る前、配達中、使い終えたあと。結果は下に表示します。',24)),
  measurement('町の決まりでは、期限を過ぎた控えを回収し、いつ回収したかを確かめられるようにします。組合の棚には元の帳面があり、配達袋には写しがあります。何を回収し、後から何で確かめるか試しましょう。',[
    ['scope','回収するもの',{original:'棚にある元の帳面',both:'棚の帳面と配達袋の写し'}],
    ['receipt','組合の棚に残すもの',{none:'何も残さない',copies:'回収した帳面の写し',mark:'回収の日と係の署名だけ'}],
  ],({scope,receipt})=>[
    ['配達先が載った控え',(Number(scope==='original')+Number(receipt==='copies'))+'部が残った'],
    ['控えをいつ回収したか',receipt==='mark'?'日付と担当を確かめられる':'日付と担当を確かめられない'],
  ],[{scope:'original',receipt:'none'},{scope:'both',receipt:'copies'},{scope:'both',receipt:'mark'}]),
]);

const nightMail=[
  {time:22,kind:'order'}, {time:23,kind:'order'}, {time:24,kind:'flood'}, {time:26,kind:'order'},
];
const bell=['bell','夜に鳴らす知らせ',{all:'注文も川の増水も鳴らす',quiet:'朝まで鳴らさない',urgent:'川の増水だけ鳴らす'}];
function deliverNight({bell,orders='bell',listener='awake',reserve='none'}) {
  return nightMail.map(({time,kind})=>{
    const rings=kind==='flood'?bell!=='quiet':bell==='all'&&orders==='bell';
    if (rings&&listener!=='deaf'&&listener!=='away') return {kind,time,action:'ring',arrival:time};
    if (kind==='flood'&&reserve==='watch') return {kind,time,action:'visit',arrival:time};
    return {kind,time,action:'wait',arrival:30};
  });
}
const night=changingConditions([
  measurement('夜に三件の注文と一度の増水の知らせが届きます。組合が鐘を鳴らす条件と、本人が注文を受け取る時刻を変え、何度起きるかと増水がいつ伝わるかを比べましょう。',[
    bell,
    ['orders','本人が選ぶ注文の受け取り方',{bell:'組合が鳴らす鐘を受け取る',morning:'朝にまとめて受け取る'}],
  ],settings=>{
    const delivered=deliverNight(settings);
    const orders=delivered.filter(mail=>mail.kind==='order');
    return [['鐘で起きる回数',delivered.filter(mail=>mail.action==='ring').length+'回'],
      ['注文への合計の待ち時間',orders.reduce((sum,mail)=>sum+mail.arrival-mail.time,0)+'時間'],
      ['増水の知らせ',delivered.find(mail=>mail.kind==='flood').arrival===24?'夜のうちに届く':'朝まで届かない']];
  },[{bell:'all',orders:'bell'},{bell:'all',orders:'morning'},{bell:'quiet',orders:'bell'},{bell:'urgent',orders:'bell'}],settings=>
    colorGrid(deliverNight(settings).map(mail=>mail.action==='wait'?dark:mail.kind==='flood'?gold:blue),4,
      '左から四つの知らせ。青は注文の鐘、金は増水の鐘。暗い枠は朝まで待った知らせ。',24)),
  measurement('増水だけ鐘で知らせることにしました。鐘のそばにいない人や、鐘が聞こえにくい人はどうなるでしょう。夜番が鐘の届かない家を訪ね、戸口の灯りと書き付けも使って返事を受ける方法を試します。',[
    ['listener','知らせを待つ人',{awake:'家で鐘が聞こえる人',away:'鐘から離れた家にいる人',deaf:'鐘が聞こえにくい人'}],
    ['reserve','鐘以外の知らせ',{none:'ここでは用意しない',watch:'夜番が戸口まで行き、返事を受ける'}],
  ],settings=>{
    const warning=deliverNight({...settings,bell:'urgent'}).find(mail=>mail.kind==='flood');
    const heard=warning.action==='ring';
    const answered=warning.action==='visit';
    return [['増水を知った時刻',warning.arrival===24?'夜のうち':'朝になってから'],
      ['知らせを受けたこと',answered?'夜番が返事を確かめた':heard?'本人は聞いたが、返事は残らない':'夜の間は確かめられない']];
  },[{listener:'awake',reserve:'none'},{listener:'away',reserve:'none'},{listener:'away',reserve:'watch'},
    {listener:'deaf',reserve:'none'},{listener:'deaf',reserve:'watch'}]),
]);

export const workshopNoticeOversightExperiments={
  'workshop-audit-a-route-ranking-model-with-two-groups-of-travelers':routes,
  'workshop-assign-owners-and-protect-a-delivery-record-through-retirement':authorized,
  'workshop-look-past-faster-replies-when-designing-night-alerts':night,
};
