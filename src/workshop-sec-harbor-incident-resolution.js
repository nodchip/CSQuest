import { changingConditions, measurement, playEvents } from './workshop-measurements.js';

const incident=playEvents([
 {
  prompt:'港の掲示が止まりました。舟の便はまだ出ます。止まった場所を確かめ、案内を続けながら、調べるための帳面を残そう。',controls:{scan:'確かめる広さと時刻を記す',paper:'切り離した掲示の代わりに紙で案内する',
   copy:'別の係が調べられるように控えを写す',rush:'先に掲示の灯を入れ直す'},
  start:()=>({scan:false,paper:false,copy:false,note:'掲示の灯が消えました。舟は動いています。'}),
  send(state,action){
   if(action==='scan')return {...state,scan:true,note:'止まった区画と最初に見た時刻を記しました。'};
   if(action==='paper'&&state.scan)return {...state,paper:true,note:'止まった掲示だけを切り離し、紙の案内に替えました。'};
   if(action==='copy'&&state.paper)return {...state,copy:true,note:'控えを写し、提出してくれた係を記しました。'};
   return {...state,note:'止まった区画を確かめ、案内を守りながら調べる資料を残そう。'};
  },
  read:state=>[['止まった範囲',state.scan?'掲示一か所を記録':'未確認'],['舟の案内',state.paper?'紙で続けている':'停止した掲示だけ'],
   ['資料',state.copy?'別の係が読める写しを保全':'写しを残していない']],
  checks:{'止まった範囲と時刻を確認する':state=>state.scan,'紙の案内を始める':state=>state.paper,
   '調べる係が読める写しを残す':state=>state.copy},
 },
 {
  prompt:'次の朝、工房から戻った掲示を試しの机に置きます。修理した掲示の内容と係を確かめ、受付に戻したあとも見守ろう。',
  controls:{inspect:'掲示の内容と書き替えられる係を確認する',open:'掲示を窓口に戻す',
   observe:'開けたあとの様子と、初めて気づいた時刻を控える'},
  start:()=>({inspect:false,open:false,observe:false,note:'修理した掲示を試しの机に載せました。'}),
  send(state,action){
   if(action==='inspect')return {...state,inspect:true,note:'予定が合い、指定した係だけが書き替えられました。'};
   if(action==='open'&&state.inspect)return {...state,open:true,note:'確認した掲示を窓口に戻しました。'};
   if(action==='observe'&&state.open)return {...state,observe:true,note:'再開した時刻と、そのあとの様子を記録しました。'};
   return {...state,note:'窓口に戻す前の確認と、戻したあとの見守りを順に行おう。'};
  },
  read:state=>[['戻す前の確認',state.inspect?'内容と係を試した':'まだ試しの机にある'],['受付',state.open?'掲示を戻した':'紙の案内を続けている'],
   ['見直し',state.observe?'再開と見守りの記録を残した':'再開後の記録がない']],
  checks:{'掲示の内容と書き替える係を試す':state=>state.inspect,'確認した掲示を戻す':state=>state.open,
   '見守りと見直しの控えを残す':state=>state.observe},
 },
]);

const papers={today:['港の今日の運行帳。今朝の受付を調べる','日と目的が許しの札にそろうので確認できる'],
 other:['支流の港にある旅人の個人帳','保管場所と資料が許しの札の外。別に確認が必要'],
 more:['こちらの港の先月の運行帳。時刻の違いを調べる','同じ港でも、許された日が違う。日を加える許しが必要']};
const authority=measurement('港の運行帳を、今朝の受付について、今日の分だけ調べてよいそうです。三冊のうち、今の許しで開けられる帳面を見よう。',
 [['paper','窓口に出した帳面',Object.fromEntries(Object.entries(papers).map(([key,[label]])=>[key,label]))]],
 ({paper})=>[['今の許しで調べられるか',papers[paper][1]]],Object.keys(papers).map(paper=>({paper})));
const proof=measurement('運行帳の写しを会議に示したいと頼まれました。帳面を誰が預けたかと、会議で求める控えの種類を確かめよう。',
 [['place','提出する会議',{local:'港の会議。原本の係と写しの照合を求める',elsewhere:'支流の会議。預けた時と写した時の控えも求める'}]],
 ({place})=>[['どちらにも必要なこと','帳面の出どころと写しの照合を記す'],
  ['会議で求める控え',place==='local'?'港の受け渡しの係と、照合に使った方法':'預けた時と写した時を控え、支流の提出の決まりを確かめる']],
 [{place:'local'},{place:'elsewhere'}]);

const custody=playEvents([
 {
  prompt:'板番が閉じた帳面を持ってきました。誰が預けたかを控え、監督係に写しを渡して、帳面を保管しよう。',
  controls:{record:'預かった係と時刻、帳面の印を記す',transfer:'帳面の元の印と照らして、調べる係へ写しを渡す',
   keep:'期日と保管の指示を確かめて棚へ預ける',pending:'保留の指示が残っている控えを開く',
   approved:'期限が過ぎ、処分を許された控えを開く',discard:'用が済んだと聞いて帳面を処分する'},
  start:()=>({record:false,transfer:false,keep:false,pending:false,approved:false,note:'板番から帳面を預かりました。'}),
  send(state,action){
   if(action==='record')return {...state,record:true,note:'帳面の識別の印、受け付けた係、時刻を記しました。'};
   if(action==='transfer'&&state.record)return {...state,transfer:true,note:'渡す側と受け取る係、理由と写しの印を控えました。'};
   if(action==='keep'&&state.transfer)return {...state,keep:true,note:'保存する期日があるため、原本と受け渡し控えを棚に預けました。'};
   if((action==='pending'||action==='approved')&&state.keep){
    return {...state,[action]:true,note:action==='pending'?'保留の指示があるため預かったままにします。':'担当、時刻、許しの記録と処分の結果を控えます。'};
   }
   return {...state,note:'係と引き継ぐ印を記し、保管する指示がいつまでか確かめよう。'};
  },
  read:state=>[['最初に預かった控え',state.record?'係、時刻、帳面の印がある':'まだ控えがない'],
   ['受け渡し',state.transfer?'理由と二人の係、渡した写しの印がある':'受け渡しの控えがない'],
   ['保管',state.keep?'指定した期日まで保持':'保管の指示の確認が必要'],
   ['保留の指示がある時',state.pending?'預かったまま':'条件を見ていない'],
   ['処分を許された時',state.approved?'担当と結果を記録':'条件を見ていない']],
  checks:{'最初に受け取った控えを記す':state=>state.record,'写しを渡した控えを記す':state=>state.transfer,
   '指示を見て原本と控えを預ける':state=>state.keep,
   '保留中の帳面の扱いを見る':state=>state.pending,'許された処分の控えを確かめる':state=>state.approved},
 },

 {
  prompt:'翌朝、会議で帳面の二つの写しについて確かめたことを話します。調べたところと、確かめられなかったことを読み分けよう。',
  controls:{checked:'番号が一件違ったという照合の控えを読む',reason:'二つの時計の控えを読む',who:'受け渡した係の控えを読む'},
  start:()=>({checked:false,reason:false,who:false,note:'三つの控えがあります。'}),
  send(state,action){
   return {...state,[action]:true,note:{checked:'この方法で一件の違いを確かめました。',reason:'時計のずれが分からず、いつなぜ違ったかは分かりません。',
    who:'誰が預かったかは分かります。違いを作った人は分かりません。'}[action]};
  },
  read:state=>[['確かめたこと',state.checked?'照合で一件の違いを確認した':'未確認'],
   ['いつ違ったか',state.reason?'時計のずれが分からない':'未確認'],['誰が違いを作ったか',state.who?'受け渡しの係しか分からない':'未確認']],
  checks:{'自分が確認した結果を読む':state=>state.checked,'時刻から分かる範囲を読む':state=>state.reason,'人について分かる範囲を読む':state=>state.who},
 },
]);

export const secHarborIncidentResolution={
 'workshop-respond-to-a-harbor-incident-while-preserving-evidence-and-restoring-service':incident,
 'workshop-check-evidence-authority-scope-and-jurisdiction-before-using-records':changingConditions([authority,proof]),
 'workshop-document-evidence-custody-from-collection-through-disposal-and-testimony':custody,
};
