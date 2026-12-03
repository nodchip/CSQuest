import {changingConditions,measurement} from './workshop-measurements.js';

const timetableAccess=measurement('船の時刻は旅人なら誰でも読めますが、書き換えるのは今の当番だけです。門の見張りを読み手と書き手で分けた時の動きを試そう。',
 [['gate','知らせを扱う場所',{open:'読むのも直すのも同じ、誰でも通る場所',check:'読む場所は公開し、直す場所では当番を照合'}],
  ['person','来た人',{guest:'時刻を見たい旅人',old:'当番を終えた係',keeper:'いまの当番'}],
  ['work','頼むこと',{read:'時刻を読む',change:'時刻を朝の鐘に直す'}]],({gate,person,work})=>{
  const permitted=work==='read'||gate==='open'||person==='keeper';
  return [['受け付けたか',permitted?'受け付けた':'変更できない'],
   ['旅人に出る時刻',work==='change'&&permitted?'朝の鐘':'前の昼の鐘'],
   ['取っておく控え',work==='change'&&permitted?'変更した時刻と係を控える':'案内の値は変えていない']];
 },[{gate:'open',person:'guest',work:'change'},{gate:'check',person:'guest',work:'change'},
    {gate:'check',person:'guest',work:'read'},{gate:'check',person:'old',work:'change'},{gate:'check',person:'keeper',work:'change'}]);
const timetableStops=measurement('船の時刻を決める係から連絡が来ない間、旅人は「今の時刻」を知りたいそうです。確認済みの札をどう置き、いつの案内かどう伝えるか試そう。',
 [['link','港の便との連絡',{live:'いつもの連絡が取れる',missing:'港の新しい連絡が来ない'}],
  ['back','掲示に置く控え',{none:'前に見た値を日付なしで置く',date:'確認した時刻を添え、今の値は不明と示す'}]],({link,back})=>[
  ['読める船の時刻','昼の鐘'],
  ['その札が今の時刻か',link==='live'?'係がいま確認した値':back==='date'?'前の日に確認した札。今日の時刻は不明':'前の値だが、古い札か分からない']
 ],[{link:'live',back:'none'},{link:'missing',back:'none'},{link:'missing',back:'date'}]);

const visits=[['紅','朝','東'],['藍','朝','東'],['藍','昼','西'],['藤','朝','西'],['紅','昼','東']];
const counting=measurement('道を直す係は、朝と昼に通った回数を知りたいそうです。通った人の印まで外へ送る場合と、分かれ道で先に数える場合に、受け手が知ることを比べよう。',
 [['send','係へ渡す控え',{local:'現地で朝と昼の回数を数えて合計だけ渡す',history:'人の印・時刻・道を一通ずつすべて渡す',hide:'全部送って、掲示の見た目だけ合計にする'}]],({send})=>{
  const tally=visits.reduce((total,[,time])=>({...total,[time]:(total[time]??0)+1}),{});
  return [['道を直す係が知りたい回数','朝'+tally.朝+'、昼'+tally.昼],
   ['受け取る保管先に人の控えがあるか',send==='local'?'時刻ごとの合計だけ':'人の印と歩いた道が残る']];
 },[{send:'local'},{send:'history'},{send:'hide'}]);
const smallAreas=measurement('通った回数だけでも、西の道を昼に一人だけ通れば、周りで見た人には誰のことか分かるかもしれません。細かい表と長い時間にまとめる表、違う表を重ねる時を比べよう。',
 [['scope','広場へ出すまとめ',{fine:'昼の東と西を別々に出す',broad:'昼に東西を通った合計だけ出す',both:'昼の全体と、片方だけの表を出す'}]],({scope})=>{
  const midday=visits.filter(([,time])=>time==='昼'),east=midday.filter(([, ,place])=>place==='東').length;
  return [['帳面を見て計算できること',scope==='fine'?'東'+east+'と西'+(midday.length-east)+'を読める':scope==='both'?'全体'+midday.length+'から東'+east+'を引き、西'+(midday.length-east)+'人だと分かる':'昼に通った合計'+midday.length+'だけ分かる'],
   ['道を直す係が分かる範囲',scope==='broad'?'昼の傾向まで。どちらの道かは分からない':'どちらの道だったか見える']];
 },[{scope:'fine'},{scope:'broad'},{scope:'both'}]);

const askAnother=measurement('いつもの係に似た声で、急いで名簿を送るよう便が届きました。そこに書かれた返事先か、前から案内帳にある係か、どちらで確認するか選ぼう。',
 [['source','尋ねる先',{sealed:'届いた便に書かれた返事先',ledger:'前の案内帳にある係の窓口'}],
  ['state','案内帳を開いたとき',{line:'係が確認に応じる',waiting:'係は席を外し、返事はまだない'}]],({source,state})=>[
  ['得られた根拠',source==='sealed'?'同じ便に書かれた返事先の話だけ':state==='line'?'前から知る窓口で、名簿を頼んでいないと確かめた':'以前の窓口の返事はまだ待っている'],
  ['今の判断',source==='ledger'&&state==='line'?'名簿を頼んだ便は確認できなかった':'出した相手はまだ分からない']
 ],[{source:'sealed',state:'line'},{source:'ledger',state:'line'},{source:'ledger',state:'waiting'}]);
const minimize=measurement('名簿をすぐ送るよう頼む便を、係へ調べてほしいと伝えます。時間と要点だけ知らせる時、元の名簿も添える時、広場へ写す時で何が広がるか試そう。',
 [['action','係に知らせるためにすること',{hold:'名簿は保留し、時刻と便の要点だけ担当へ届ける',attach:'時刻と、名簿の写しも担当へ届ける',public:'元の便と名簿の写しを広場の札にする'}]],({action})=>[
  ['事を調べる係に届いた情報',action==='hold'?'時刻と便の要点だけ':'時刻、便の要点、名簿の名前'],
  ['名簿が新しく広がる範囲',action==='hold'?'写しは渡していない':action==='attach'?'確認に要らない名簿の写しが増えた':'港にいる人へ名簿の写しが広がる']
 ],[{action:'hold'},{action:'attach'},{action:'public'}]);

const lamp=measurement('港の灯りは、夜に誰かが通ったとき点きます。遠くの係から返事が来ない場合でも、現地の灯りと通った控えを別に考えよう。',
 [['when','知らせの便',{yes:'返事が届く',no:'便が止まる'}],
  ['work','現地での灯りの使い方',{remote:'離れた係の返事が来てから点ける',local:'港で人が通ったら点け、当番も点けられる'}],
  ['keep','通った時に残す控え',{only:'通った回数だけ',detail:'人の印ごとの通過した時刻'}]],({when,work,keep})=>{
  const on=when==='yes'||work==='local';
  return [['灯り',on?'夜の道を照らした':'返事がなく灯らなかった'],
   ['便が戻った時に渡る控え',keep==='only'?'通った回数だけ':'時刻と人を結ぶ控えも溜まっていた']];
 },[{when:'yes',work:'remote',keep:'only'},{when:'no',work:'remote',keep:'only'},
    {when:'no',work:'local',keep:'only'},{when:'no',work:'local',keep:'detail'}]);
const lampLife=measurement('灯りの道具を作った職人が、もう部品を直せないと知らせてきました。住んでいる人が夜も通れるように、代わりの灯りと古い控えを確かめよう。',
 [['plan','今の道具を替える手順',{unplug:'今の灯りをそのまま外す',swap:'代わりの灯りを点けてから替える',audit:'灯りを引き継ぎ、外の倉と写しの控えも片付ける'}]],({plan})=>[
  ['夜の道',plan==='unplug'?'次の灯りがまだなく暗い':'代わりの灯りを使える'],
  ['前の控え',plan==='audit'?'遠くの倉と復旧に使う写しまで確認した':'遠くの倉や予備の写しはまだ調べていない']
 ],[{plan:'unplug'},{plan:'swap'},{plan:'audit'}]);

export const workshopHarborNotices={
 'workshop-design-a-harbor-timetable-service-with-security-built-in':changingConditions([timetableAccess,timetableStops]),
 'workshop-read-a-useful-path-counter-without-collecting-travel-histories':changingConditions([counting,smallAreas]),
 'workshop-verify-an-urgent-ferry-message-through-a-known-independent-channel':changingConditions([askAnother,minimize]),
 'workshop-keep-a-public-lantern-working-locally-with-limited-sensor-data':changingConditions([lamp,lampLife]),
};
