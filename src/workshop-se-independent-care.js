import { changingConditions, measurement } from './workshop-measurements.js';

const help={
 hall:'列にいるまま、名前と行き先を大声で答える',
 device:'いつも使う案内箱で確認する',
 clerk:'別の机で係と、受け付けの印と控えを照らし合わせる',
};
const pass=measurement('港の旅人が札を入れた案内箱をなくしました。出航までに札を受け取りたいそうです。列、案内箱、係の机でそれぞれ何ができるか試そう。',
 [['help','確認できる場所',help],
  ['condition','旅人が持っているもの',{lost:'紙の予約番号の控えだけ',present:'案内箱と紙の控え'}]],
 ({help,condition})=>[['札を戻せるか',help==='device'&&condition==='lost'?'案内箱がないため確認できない':
   help==='hall'?'列に聞こえるところで確認する':'係と用件を確認できる'],
  ['用件が聞こえる範囲',help==='hall'?'列に並んでいる人にも名前と行き先が聞こえる':'本人と確認する係']],
 [{help:'hall',condition:'lost'},{help:'device',condition:'lost'},
  {help:'device',condition:'present'},{help:'clerk',condition:'lost'}]);
const records = measurement('札を戻した後、どの段階で困る人がいたか知るために控えを残します。名前を公開しなくても、待った人数や時間の合計が分かるか調べよう。',
 [['record','残した控え',{all:'渡した紙と名前を全て残す',totals:'段階別の人数、待ち時間と成功の数を控える',limited:'もう一度相談する人の控えだけ期限を決めて残す'}]],
 ({record})=>[
  ['窓口で読めるもの',{all:'待った理由と旅人の名前。必要ない確認の紙も残る',
   totals:'窓口で確認した人数と詰まったところ。旅人の名前は載せない',
   limited:'確認を続ける係だけが、期限が来るまで必要な控えを読める'}[record]],
  ['確認に使わなかった紙',record==='all'?'返さずに残った':'本人に返すか、係が回収する'],
 ],[{record:'all'},{record:'totals'},{record:'limited'}]);

const testData=[
 {place:'upper',weather:'sun',edition:'r2',used:false},
 {place:'upper',weather:'sun',edition:'r2',used:false},
 {place:'upper',weather:'rain',edition:'r1',used:true},
 {place:'lower',weather:'rain',edition:'r2',used:false},
 {place:'lower',weather:'sun',edition:'r2',used:false},
];
const independent = measurement('霧を知らせる道具を、作った工房と別の係で調べます。今の道具で使い始めてからの札と、作るときには使わなかった札を探そう。',
 [['place','調べる場所',{upper:'川上',lower:'川下'}],
  ['weather','調べる天気',{sun:'晴れの日',rain:'雨の日'}],
  ['edition','実際に使う道具',{r2:'青い印の道具',r3:'付け替えた緑の印の道具'}]],
 ({place,weather,edition})=>{
  const matched=testData.filter(row=>row.place===place&&row.weather===weather);
  const verified=matched.filter(row=>!row.used&&row.edition===edition);
  return [['その天気に使った控え',matched.length+'件'],
   ['今の道具で別の係が確かめた札',verified.length+'件'],
   ['次に観測を頼む相手',verified.length?'今の試しも残し、霧の係が様子を見続ける':'霧の係がその場で観測し、結果を別に残す']];
 },[{place:'upper',weather:'sun',edition:'r2'},{place:'upper',weather:'rain',edition:'r2'},
  {place:'lower',weather:'rain',edition:'r2'},{place:'lower',weather:'rain',edition:'r3'}]);

const outcomes={
 shortage:['川上で雨が降り、確かめた控えがない','決めつけず、現地の見張りに観測を頼む'],
 closure:['危険でない時に合図が鳴り、舟が止まった','安全だった日の合図、待ち時間、物資や通学への影響を調べる'],
 upgrades:['見張り台の仕掛けを取り替えた','天気と川上・川下ごとに、別の控えでまた試す'],
};
const changes=measurement('霧の見張り台は使い始めた後も調べます。時々現地の見張りから来る控えを開き、以前に確かめた場所と違う時、次に何をするか考えよう。',
 [['event','届いた控え',Object.fromEntries(Object.entries(outcomes).map(([key,[label]])=>[key,label]))]],
 ({event})=>[['見張りの次の仕事',outcomes[event][1]]],Object.keys(outcomes).map(event=>({event})));

const sourceNotes={
 upper:['川上の人が使う案内の言い回し',6,1],
 lower:['川下の人が使う案内の言い回し',24,2],
 art:['案内に付ける絵の作者の許し',5,3],
};
const provenance=measurement('港の案内を作る前に、使う札の出どころを見直します。川上と川下の言い回しと、絵の許しを確かめた数を分けて読もう。',
 [['source','工房に集まった控え',Object.fromEntries(Object.entries(sourceNotes).map(([key,[label]])=>[key,label]))]],
 ({source})=>{
  const [,total,relevant]=sourceNotes[source];
  return source==='art'?
   [['絵の許しを確認できた数',relevant+'件 / '+total+'件'],['次に確かめること','許しが見つからない絵の作者を調べる']]:
   [['確かめた知らせの数',total+'件'],['同じ危険でも保留になった知らせ',relevant+'件 / '+total+'件'],
    ['次に確かめること','同じ天気と危険で、場所による言い回しを追加して試す']];
 },Object.keys(sourceNotes).map(source=>({source})));
const reports={
 text:['流れるように読める手紙の文','読みやすいと分かった。出航の返事はまだない'],
 time:['独立した港の時刻表','手紙の時刻と違う。港の係の返事を待つ'],
 clerk:['前から知っている港の係の窓口','今日の出航時刻を確かめ、違った案内を直せる'],
};
const corroborate=measurement('ふだんの知らせと違う出航時刻を書いた手紙が届きました。旅人に広げる前に、どの控えなら確認に使えるか比べよう。',
 [['evidence','確かめた場所',Object.fromEntries(Object.entries(reports).map(([key,[label]])=>[key,label]))]],
 ({evidence})=>[['手紙について確かめたこと',reports[evidence][1]]],Object.keys(reports).map(evidence=>({evidence})));

export const seIndependentCare={
 'workshop-restore-a-lost-pass-with-an-accessible-private-help-desk':changingConditions([pass,records]),
 'workshop-audit-a-fog-model-for-provenance-independent-testing-and-unintended-harm':changingConditions([independent,changes]),
 'workshop-review-ai-data-rights-and-protect-confirmation-from-false-messages':changingConditions([provenance,corroborate]),
};
