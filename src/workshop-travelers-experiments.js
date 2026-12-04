import {changingConditions,measurement} from './workshop-measurements.js';

const conditions={day:'明るい昼に広場へ着く',night:'暗くなってから広場へ着く',paper:'現地の紙を頼りにしてきた'};
const fromTest=measurement('広場の案内の下書きを、初めて来た旅人に渡しました。調べる時間と使う道具を替え、次の門を迷わず選べたか見比べよう。',
 [['condition','旅人が案内を見る場面',conditions],
  ['phase','置いてある札',{draft:'最初の案内の下書き',updated:'夜の字を明るくし、紙の時刻も見てから知らせる案内'}]],({condition,phase})=>{
  const repaired=phase==='updated';
  const results={
   day:['六人のうち五人が使える門を選んだ','六人のうち五人が使える門を選んだ'],
   night:['字が暗くて読めないと言われた','暗い広場でも次の門の名が読めた'],
   paper:['分かれ道に置いた紙が昨日のままだった','分かれ道の紙にも今の行き先を書けた']
  };
  return [['旅人が進めたか',results[condition][Number(repaired)]],
   ['試した場所',{day:'昼の広場',night:'夜の広場',paper:'分かれ道の札'}[condition]]];
 },[{condition:'day',phase:'draft'},{condition:'night',phase:'draft'},{condition:'paper',phase:'draft'},
    {condition:'paper',phase:'updated'},{condition:'night',phase:'updated'}]);

const revision=measurement('夜の字を直したあとも、紙が古いままなら道を間違えます。紙を替える係と、旅人に歩いてもらう予定を決め、いつの案内まで確認できるか試そう。',
 [['follow','直したあとにすること',{one:'広場の下書きだけ見直す',paper:'案内係が紙も替え、日時を残す',again:'紙と広場の札を替え、夜に同じ道をもう一度歩く'}]],({follow})=>[
  ['分かれ道の紙',follow==='one'?'まだ昨日のまま':'係が替えて、いつの案内か読めた'],
  ['夜に道を選べるか',follow==='again'?'実際に歩いて東門を選べた':'この作業からはまだ分からない']
 ],[{follow:'one'},{follow:'paper'},{follow:'again'}]);

const oneSeat=measurement('渡し舟にはあと一席しかありません。広場と舟着き場から同じ便を頼まれたとき、空きを一冊で管理する場合と、別々の控えを使う場合を比べよう。',
 [['lists','受付で見る控え',{shared:'舟の係と広場で同じ台帳を見る',separate:'広場と舟着き場で前の控えを別々に見る'}],
  ['request','席の申し込み',{one:'広場から一件',two:'広場から一件、舟着き場からもう一件'}]],({lists,request})=>{
  const accepted=request==='two'&&lists==='separate'?2:1;
  return [['通った予約',accepted],['残った席',1-accepted],['申し込みを頼んだ人へ',accepted===2?'同じ席を二人に渡してしまった':'席数を超えずに返事できた']];
 },[{lists:'shared',request:'one'},{lists:'separate',request:'two'},{lists:'shared',request:'two'}]);
const accountable=measurement('広場に来られない人から、前の予約を取り消してほしいと頼まれました。次の職人が理由と結果を見直せるよう、どの係が控えるか考えよう。',
 [['desk','予約を取り消す方法',{person:'聞いた人にその場で直してもらう',keeper:'共通の控えを直せる舟の係に知らせる',help:'舟の係と窓口を決め、変更の理由と後で読む日も残す'}]],({desk})=>[
  ['前の予約が残っているか',desk==='person'?'広場の控えだけ直り、舟の控えに残った':'舟の台帳と窓口の控えでそろった'],
  ['数日後に見直すときの手がかり',desk==='help'?'だれがいつ、何を直し、いつ見直すか分かる':'いつ誰が改めて確認するかは分からない']
 ],[{desk:'person'},{desk:'keeper'},{desk:'help'}]);

const routeTools={speech:'読み上げで道順を聞く旅人',paper:'分かれ道で紙を張り替える係',hand:'片手で荷を持つ配達人'};
const detour=measurement('閉じた西門から東門へ回る知らせを、三人と一緒に作ります。どの人の前にどんな札を置くと、得たい知らせまで進めるでしょう。',
 [['person','誰と一緒に試すか',routeTools],
  ['plan','渡して試す案内',{drawing:'地図を広げるだけ',reading:'閉鎖中の門と次へ向かう門を文でも書く',shared:'文に加え、紙の更新時刻と片手で読める短い案内を添える'}]],({person,plan})=>{
  const works={speech:plan!=='drawing',paper:plan==='shared',hand:plan==='shared'}[person];
  return [['本人の道具でできたこと',works?{speech:'東門へ回ると読み上げで聞けた',paper:'更新した時刻を見て、古い紙と交換できた',hand:'片手で案内を開き、東門へ向かえた'}[person]:
    {speech:'図から閉門の情報が聞こえない',paper:'紙が昨日のものか分からない',hand:'荷物を持ったまま図を開けない'}[person]]];
 },[{person:'speech',plan:'drawing'},{person:'speech',plan:'reading'},{person:'paper',plan:'reading'},
    {person:'paper',plan:'shared'},{person:'hand',plan:'drawing'},{person:'hand',plan:'shared'}]);
const together=measurement('案内を決める相談に、旅人と門番が何度か関わることになりました。最初に困りごとを言えたか、作る時に試せたか、直す順を選べるか、招く時を替えよう。',
 [['work','一緒に考える時',{final:'作り終わった札を最後に見せる',sketch:'困ることを聞き、一緒に下書きで試す',again:'初めの相談と試作、直す順を決める時にも来てもらう'}]],({work})=>[
   ['困りごとを設計前に知らせられたか',work==='final'?'札ができてから初めて知らせた':'準備中に話せた'],
   ['直す順を決められたか',work==='again'?'試した結果を見て優先する場所を選べた':'取った意見がどう扱われるかまだ分からない']
 ],[{work:'final'},{work:'sketch'},{work:'again'}]);

export const workshopTravelersExperiments={
 'workshop-integrate-traveler-feedback-and-testing-into-a-route-project':changingConditions([fromTest,revision]),
 'workshop-design-a-reservation-system-with-visible-ownership-and-community-impact':changingConditions([oneSeat,accountable]),
 'workshop-co-design-an-accessible-detour-with-people-using-different-tools':changingConditions([detour,together]),
};
