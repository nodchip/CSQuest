import {changingConditions,measurement} from './workshop-measurements.js';

const base={gate:'西門は開いている',lamps:'案内の灯りは一つ'};
const dusk={...base,gate:'西門は日暮れに開く予定'};
const team={...base,lamps:'案内の灯りは二つ'};
const inspector={...team,gate:'点検しても西門は閉鎖中'};
function compareSheet(left,right){
  return Object.keys(base).map(key=>{
    const equal=left[key]===right[key];
    const unchanged=left[key]===base[key]||right[key]===base[key];
    const resolved=equal||unchanged;
    return [key,resolved?(left[key]===base[key]?right[key]:left[key]):null];
  });
}

const combine=measurement('元の札から二組が別々に書き直しました。二人分を重ねると、片方だけが変えた行は残せます。どちらも同じ行を変えた時に、そのまま掲示できるか試そう。',
 [['right','日暮れの予定を書いた係と合わせる札',{lamp:'灯りの数だけを書き直した札',inspect:'灯りの数と点検結果を書き直した札'}]],
 ({right})=>{
  const merged=Object.fromEntries(compareSheet(dusk,right==='inspect'?inspector:team));
  return [['西門の行',merged.gate??'同じ行に二つの内容があり、照合が必要'],
    ['案内の灯りの行',merged.lamps]];
 },[{right:'lamp'},{right:'inspect'}]);

const confirmGate=measurement('日暮れの予定と、あとから届いた点検の控えが食い違っています。いま西門は閉鎖中で、再開には次の点検が必要だと門番から聞きました。広場で読む札を選び、二人の控えも残っているか確かめよう。',
 [['gate','西門の行に使う内容',{dusk:'先に書いた日暮れの予定',confirm:'閉鎖中。再開は次の点検待ち'}],
  ['records','棚に残すもの',{one:'広場に出す一枚だけ',both:'両方の控えと広場に出す札'}]],({gate,records})=>[
   ['広場で読んだ旅人',gate==='confirm'?'西門を避け、次の点検を待つ':'日暮れに開くと思って西門へ来る'],
   ['後から読める控え',records==='both'?'二人の控えと、掲示した札が残った':'どちらの控えから札を直したか分からない'],
 ],[{gate:'dusk',records:'both'},{gate:'confirm',records:'one'},{gate:'confirm',records:'both'}]);

const duties=measurement('祭りの受け付け台を直します。来る人の希望を聞くところから、広場へ届けるところまで、人を割り当ててみよう。',
 [['people','担当の置き方',{alone:'作る人が、相談と試しも受け持つ',check:'相談係と作る人を分け、別の係が試す'}],
  ['handoff','広場へ渡すもの',{only:'直した受け付け台',note:'直した台、試した記録、前の台へ戻す手順'}]],({people,handoff})=>[
   ['受付の約束を別の目で見たか',people==='check'?'作っていない係も約束と照らし合わせた':'作った係が自分の変更を確認した'],
   ['広場で困ったとき',handoff==='note'?'広場の係は前の台へ戻す手順を読める':'どの台に戻すかを工房へ聞く'],
 ],[{people:'alone',handoff:'only'},{people:'check',handoff:'note'}]);

const openWhenReady=measurement('試した人が「空きがないときも札が出る」と見つけました。すぐ広場へ渡す場合と、直して試した後に渡す場合を比べよう。',
 [['plan','知らせを受けた後の動き',{now:'日暮れの約束に合わせ、台は先に渡す',repair:'工房が直し、別の係が空きなしと空きありを試す'}]],({plan})=>{
  const fixed=plan==='repair';
  const [soldOut,available]=[0,2].map(remaining=>!fixed||remaining>0);
  return [['空きなしで札が出たか',soldOut?'空きがないのに札が出た':'空きがないので札は出ない'],
   ['空きありで札が出たか',available?'旅人は札を受け取った':'空きがあるのに断られた'],
   ['広場へ渡す時に共有すること',fixed?'直した人と再び試した人の結果を一緒に控える':'見つかった問題を広場にも伝える']];
 },[{plan:'now'},{plan:'repair'}]);

function workSchedule(copyHours,mapHours,workers) {
  const heard = 2;
  const copy = heard + copyHours;
  const map = (workers===1 ? copy : heard) + mapHours;
  return {copy,map,finish:Math.max(copy,map)+2};
}
const schedule=measurement('案内を作ります。まず聞き取りに2時間。そのあと文に3時間、図に4時間。文と図がそろったら、合わせて試すのに2時間です。図を描く係が足りない日も試そう。',
 [['people','文と図の担当',{one:'一人が文から順に作る',two:'別の二人が一緒に始める'}],
  ['map','図にかかる時間',{usual:'いつもの4時間',flood:'川の回り道を入れて6時間'}]],({people,map})=>{
  const times=workSchedule(3,map==='usual'?4:6,people==='one'?1:2);
  return [['文が終わる時刻','開始から'+times.copy+'時間後'],
    ['図が終わる時刻','開始から'+times.map+'時間後'],
    ['案内を出せる時刻','開始から'+times.finish+'時間後']];
 },[{people:'one',map:'usual'},{people:'two',map:'usual'},{people:'two',map:'flood'}]);

const meeting=measurement('広場は8時間後に案内を出すつもりでしたが、回り道を描くなら2時間延びます。誰が知らせ、どの時刻を伝えるか、打ち合わせの控えを使って引き継ごう。',
 [['note','広場へ渡す控え',{old:'前の約束の8時間後とだけ書く',wait:'図に時間が掛かるとだけ伝える',
  full:'図が延びた理由と新しい時刻、それを伝える当番を書く'}]],({note})=>[
   ['広場の係が決められること',note==='old'?'8時間後に集まるが、まだ案内ができていない':
    note==='wait'?'案内は遅れると分かるが、いつ集まるか決められない':'開始から10時間後に集まるよう知らせられる'],
   ['次に伝える人',note==='full'?'広場への使いを当番から頼める':'誰が知らせるかまだ決まっていない'],
 ],[{note:'old'},{note:'wait'},{note:'full'}]);

const suggestions=[
 {person:'紙を片手で持つ配達係',needs:'夕方に読める紙',test:'札を片手でめくる'},
 {person:'音で札を見分ける案内係',needs:'札の名前を読める見本',test:'二つの名前を聞き分ける'},
 {person:'昼に席を外す倉庫係',needs:'夕方に読める紙',test:'暗い倉庫で文字を読む'},
];
const include=measurement('昼の見せ合いだけだと、試したいことを話せない仲間がいます。どんな資料と受け取り方を用意すると、次に試すことが増えるか調べよう。',
 [['time','意見を聞く時',{live:'昼の席で聞く',note:'昼と夕方に控えを受け付ける'}],
  ['copy','仲間が確認できる見本',{visual:'机の上の絵だけ',named:'絵と、名前が読み取れる札'}]],({time,copy})=>{
  const channels=[time==='note'?'夕方に読める紙':null,copy==='named'?'札の名前を読める見本':null];
  const gathered=suggestions.filter(({needs})=>channels.includes(needs));
  return [['意見が届いた人',gathered.map(({person})=>person).join('、')||'三人とも控えを渡せなかった'],
   ['次の試しに足すこと',gathered.map(({test})=>test).join('、')||'この条件では新しい試し方を聞けなかった']];
 },[{time:'live',copy:'visual'},{time:'note',copy:'visual'},{time:'note',copy:'named'}]);

const reflect=measurement('控えが三人から届きました。人数だけを報告する場合と、試せたことや残ったことを記す場合を比べ、次にどれを見せ合うか決めよう。',
 [['plan','報告に残すもの',{count:'届いた控えは三人分と記す',examples:'試した札、困った場所、次に直す係を記す'}]],({plan})=>[
   ['次の見せ合いで分かること',plan==='count'?'三人分集まったことだけ分かる':'どの札をもう一度試せばよいか分かる'],
   ['次に調べたい条件','暗い倉庫でも知らせが読めるか'],
 ],[{plan:'count'},{plan:'examples'}]);

export const workshopTeamPlanning={
 'workshop-merge-two-gate-reports-and-verify-the-common-base':changingConditions([combine,confirmGate]),
 'workshop-assign-roles-and-follow-a-team-plan-through-a-release-review':changingConditions([duties,openWhenReady]),
 'workshop-run-a-planning-meeting-and-revise-a-dependent-work-schedule':changingConditions([schedule,meeting]),
 'workshop-remove-barriers-so-more-guild-members-can-review-a-change':changingConditions([include,reflect]),
};
