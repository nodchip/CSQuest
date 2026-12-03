import {changingConditions,measurement} from './workshop-measurements.js';

const rulesWork={old:'番号順で写す第一版',latest:'時刻も欄に足す新しい版'};
const original={east:3,west:1};
const expected='東口3／西口1';
const make=measurement('二つの工房で、同じ道の控えから案内を写します。札が届いた順、道の数、写し方を替え、出来た札が同じかを照らし合わせよう。',
 [['order','届いた札の順',{west:'西、東の順',east:'東、西の順'}],
  ['edition','写す道の数',{old:'前の控え、西口1と東口3',new:'今日の控え、西口2と東口3'}],
  ['rules','工房で使う写し方',rulesWork]],({order,edition,rules})=>{
  const route=edition==='old'?original:{...original,west:2};
  const delivered=order==='west'?['west','east']:['east','west'];
  const taken=delivered.toSorted();
  const result=taken.map(key=>(key==='east'?'東口':'西口')+route[key]).join('／')+(rules==='old'?'':'／時刻を添える');
  return [['出来た札',result],['最初に配った札との照合',result===expected?'同じ内容':'違う内容']];
 },[{order:'west',edition:'old',rules:'old'},{order:'east',edition:'old',rules:'old'},
    {order:'east',edition:'new',rules:'old'},{order:'east',edition:'old',rules:'latest'}]);

const hiddenInputs=measurement('同じ控えを使ったのに別の工房の札だけ、最後に鐘の時刻が入っていました。台にまかせる場合と、時刻を書くか決めて手順に残す場合を比べよう。',
 [['weaver','案内を写す工房',{east:'東の工房、最初の鐘',west:'西の工房、夕方の鐘'}],
  ['time','時刻の入れ方',{defaults:'工房が普段使う鐘を入れる',agreed:'依頼で決めた、時刻なしの書式を使う'}]],({weaver,time})=>{
  const result=expected+(time==='agreed'?'':weaver==='east'?'／朝の鐘':'／夕方の鐘');
  return [['出来た札',result],['どの手順を使ったか',time==='agreed'?'一緒に決めた手順を記した':'決めていなかった工房の鐘が入った']];
 },[{weaver:'east',time:'defaults'},{weaver:'west',time:'defaults'},{weaver:'west',time:'agreed'},{weaver:'east',time:'agreed'}]);

const stamps=measurement('広場の案内札が夕方七時から八時へ変わりました。配った前の札と、その後に書いた下書きを、同じ棚から探し直そう。',
 [['name','探す札の印',{fixed:'配った日に付けた印',newest:'棚の一番新しい札'}],
  ['workday','いつ棚を開くか',{before:'新しい下書きが届く前',after:'新しい下書きが届いた後'}]],({name,workday})=>{
  const changed=name==='newest'&&workday==='after';
  return [['札にある門の閉まる時刻',changed?'夜八時':'夜七時'],
   ['配った日に使った試し書き',changed?'別の版。まだ試していない':'同じ版。配った日に試した控えがある']];
 },[{name:'fixed',workday:'before'},{name:'newest',workday:'after'},{name:'fixed',workday:'after'}]);

const backtrack=measurement('新しい案内札に誤りがあり、前の版へ戻すことを考えています。今ある記録を読めるか、実際に戻す対象はどれか、二つを比べよう。',
 [['record','受付に残っている台帳',{old:'前の版で作った台帳',updated:'新しい欄だけで書き直した台帳'}],
  ['action','戻す時にすること',{label:'控えの印だけを前のものにする',replace:'前の札を配り直し、同じ版で台帳を開く',copy:'保管した前の控えを使って読み直す'}]],({record,action})=>{
  const known=record==='old'||action==='copy';
  return [['広場に渡る札',action==='label'?'札は今の版のまま':'前に確かめた札の版に切り替わる'],
   ['前の札の係が読める記録',known?'前の欄を読める':'読み方が違い、今の台帳を読めない'],
   ['残る作業',action==='copy'&&record==='updated'?'書き直した後の便を、前の控えと照合する':'今使う台帳で、旅人に知らせる前に試す']];
 },[{record:'updated',action:'label'},{record:'updated',action:'replace'},{record:'updated',action:'copy'},
    {record:'old',action:'replace'}]);

const changes=measurement('谷から門が閉じる時刻を直した札が届きます。前の紙を残して変わった所だけを写すと早いのですが、どの控えを使ったか印がないと古い札が残ります。',
 [['stamp','手順に残る案内元',{missing:'使った案内元が書いてない',known:'使った案内元と変わった札が記録されている'}],
  ['copy','作り方',{resume:'変わった札だけを写す',complete:'全ての札を写し直す'}]],({stamp,copy})=>{
  const stale=stamp==='missing'&&copy==='resume';
  return [['かかった手間',copy==='resume'?2:5],['作った札にある閉門',stale?'前の夜七時が残った':'今の札どおり夜八時'],
   ['受け取った控えの範囲',stamp==='missing'?'他から取った札を指定していない':'札と手順を同じ版から使う']];
 },[{stamp:'missing',copy:'resume'},{stamp:'known',copy:'resume'},{stamp:'known',copy:'complete'}]);

const accepted=measurement('共有する棚に案内の版A、B、Cが届きました。組み立てが済んだこと、使って確かめたこと、まだ待っていることを区別しよう。',
 [['record','見る案内の版',{A:'版A',B:'版B',C:'版C'}],
  ['choice','検査から知らせる時',{own:'読んだ版の検査だけを見る',last:'前の案内の合格を引き継ぐ'}]],({record,choice})=>{
  const examined={A:['出来た','最後まで通れた'],B:['出来た','閉じた門を通れると案内した'],C:['まだ出来ていない','報告待ち']}[record];
  return [['札を組み立てたか',examined[0]],['旅人が使ってみた記録',examined[1]],
   ['棚の表示に出る知らせ',choice==='last'?'前の版の合格が残った':record==='A'?'使えた':record==='B'?'道を直して再試験':'結果を待つ']];
 },[{record:'A',choice:'own'},{record:'B',choice:'own'},{record:'C',choice:'own'},{record:'C',choice:'last'}]);

const candidates=[['1.2.3',1,2,3,false],['1.2.4',1,2,4,false],['1.3.0',1,3,0,false],['2.0.0',2,0,0,false],['1.4.0の試作',1,4,0,true]];
const versions=measurement('村から、札を差し替える部品が届きました。作業台には「一番目の数が1で、1.2.3以降の確かめ済みの部品」と書いてあります。使う部品の版と、許される範囲を見よう。',
 [['record','部品を選ぶ札',{range:'使える版の範囲だけを見る',kept:'前に使った一つの版を見る',any:'新しく届いた候補を全部見る'}]],({record})=>{
  const options=candidates.filter(([,major,minor,patch,preview])=>record==='any'||!preview&&major===1&&(minor>2||minor===2&&patch>=3));
  return [['候補として表示した版',record==='kept'?'1.2.3':options.map(([label])=>label).join('、')],
   ['同じ部品を選び直せるか',record==='kept'?'使った版を指定している':'使う版をまだ一つに絞っていない']];
 },[{record:'range'},{record:'kept'},{record:'any'}]);
const componentCheck=measurement('新しい版の部品を試すため、東と西の工房で同じ案内札を作ります。直接使う部品と、その中で使う小さな部品も控える場合と比べよう。',
 [['cloth','手元にある部品',{old:'前の部品、1.2.3',updated:'新しい部品、1.3.0'}],
  ['memo','二つの工房が見られる控え',{broad:'使ってよい版の範囲だけ',fixed:'今回使う部品と、中で使う小さな部品の版'}]],({cloth,memo})=>{
  const same=memo==='fixed';
  return [['使うことにした部品',cloth==='old'?'1.2.3':'1.3.0'],
   ['東の案内を組み立てる札',same?'二工房で決めた束を使った':'東で前に持っていた束を使った'],
   ['西の案内を組み立てる札',same?'二工房で決めた束を使った':'西であとから届いた束を使った'],
   ['調べる結果',same?'同じ入力で作り、使えるか両方で試せる':'二工房から出た差に、部品の版の違いも入る']];
 },[{cloth:'old',memo:'broad'},{cloth:'updated',memo:'broad'},{cloth:'updated',memo:'fixed'}]);

export const workshopVersionExperiments={
 'workshop-reproduce-a-build-from-a-versioned-recipe-and-declared-inputs':changingConditions([make,hiddenInputs]),
 'workshop-identify-a-tested-release-by-tag-and-keep-a-rollback-version':changingConditions([stamps,backtrack]),
 'workshop-match-a-build-and-continuous-integration-report-to-its-revision':changingConditions([changes,accepted]),
 'workshop-check-a-version-range-and-a-lockfile-before-updating-a-component':changingConditions([versions,componentCheck]),
};
