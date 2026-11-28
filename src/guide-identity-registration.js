import {nameAccessAssess,nameAccessCases} from './name-access-workshop.js';

const table=(caption,columns,rows)=>({caption,columns,rows});
const cases=Object.keys(nameAccessCases);
const baseNameConfig={shape:'split',characters:'ascii',badge:'internal'};
export const registrationChanges=[
 {key:'characters',value:'unicode',label:'本人の表記に使う文字を受け付ける'},
 {key:'shape',value:'whole',label:'姓と名の二つを必須にせず、本人から名前を受け付ける'},
 {key:'badge',value:'alias',label:'受付の記録と、本人の選んだ公開名を分ける'},
 {key:'badge',value:'internal',label:'受付の名前をそのまま全員の公開用の名札に載せる'},
];
export function testRegistrationChanges(selected){
 const config={...baseNameConfig};
 for(const index of selected){
  const {key,value}=registrationChanges[index];
  config[key]=value;
 }
 return cases.map(id=>({id,...nameAccessAssess(config,id)}));
}
const before=table('三人の旅人が受付で伝えたこと',['旅人','希望'],cases.map(id=>[nameAccessCases[id].name,nameAccessCases[id].request]));
const measures=table('集いの参加の仕方を見直す五つの考え方',['考え方','集いでの例'],[
 ['多様性','参加者の経験、背景、得意なことなどにさまざまな違いがある'],
 ['平等','参加者全員に同じ長さの発言時間を用意する'],
 ['公平','それぞれが参加を妨げられないよう、通訳、準備時間、移動の支援など必要な条件を整える'],
 ['包摂','人を招き、違う意見が届き、決定や活動への参加ができるようにする'],
 ['アクセシビリティ','障害のある人も、建物に入ったり掲示を読んで操作したりできるようにする'],
]);
function trial(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['確かめる案を一つ選びましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}

export const guideIdentityRegistrationTrials={
 assumptions:trial([
  '同じ入力欄があるので、誰もが望む名前で受付でき、誰もがその名前を公開したいと考える',
  '二つの名前や英字を求める決まりは、開発者の想定を表す。受付を済ませられるか、本人の望む名で付き合えるか、誰に見せるかに影響する',
  '名札の印刷を速くする方法だけ比べれば、誰かが参加できずに帰る理由もすべて分かる',
 ],1,[
  '入力欄を同じにしても、表記、名前の数、公開したい範囲は本人によって違います。',
  '画面の欄と記録をどう作るかは、手続きに参加し、名前を伝え、自分のことをどう見せられるかに関わります。',
  '速さを測る前に、名前を登録できるか、自分で名札の表示を決められるかを確かめます。',
 ],before),
 setup:{choices:registrationChanges.map(change=>change.label),answer:[0,1,2],run(selected){
  if(!selected.length)return {ok:false,lines:['受付に試したい変更を選びましょう。']};
  if(new Set(selected).size!==selected.length||selected.some(index=>registrationChanges[index]===undefined)||selected.includes(2)&&selected.includes(3)){
   return {ok:false,lines:['受付の名前を公開するかは、一つの方法に決めます。']};
  }
  const results=testRegistrationChanges(selected);
  const ok=results.every(result=>result.pass);
  const plot=table('変更後に三人が受付を試した結果',['旅人','受付で分かったこと'],
   results.map(({id,pass,issues})=>[nameAccessCases[id].name,pass?'本人が伝えた条件で参加できた':issues.join(' ')]));
  return {ok,lines:[ok?'三人の条件をすべて満たしました。選んだ表記を残し、公開したい呼び名を本人が選べます。':'受付や名札のどこで本人の希望と合わなかったかを見て、もう一度試しましょう。'],plot};
 }},
 reciprocal:trial([
  '人が使うサービスの決まりに合わせて、本人が見せる名前や参加する場が変わる場合がある。本人が困った点を伝え、地域の慣習も知ると、開発側も受付を変えられる',
  '使う人が名前を選んでも、受け付ける道具や地域の事情は、どのように自分のことを伝えるかに影響しない',
  '地域や見た目で本人の希望を決めれば、入力のたびに確認する必要はない',
 ],0,[
  '技術や制度は自分を表す方法に影響することがあります。個人の希望や社会の変化も、何を記録し、見せ、また直せるかの設計に影響します。',
  '名前や表示の仕方の選択が限られると、表示される情報のほか、活動に参加する機会にも影響します。',
  '同じ地域の人でも、名前の形、使う言葉、場に応じて公開する情報は異なります。選び直せる手段も考えます。',
 ],before),
 principles:trial([
  '同じ時間を配ることだけで公平を確かめられ、通訳が必要かは関係ない',
  'さまざまな背景の来場者を一度招けば、その人の意見が決定に届くことも自動的に確かになる',
  '多様性は関わる人のさまざまな違い。平等な時間の配分に加え、希望する人に通訳の準備をするのは、参加できる条件を公平に整える例',
 ],2,[
  '時間が同じでも、通訳などに必要な時間が違うことがあります。実際に参加できるかまで見ます。',
  '多様な人が居合わせることと、その場で安全に意見を出し、決定に関われることは違います。',
  '同じ時間を用意する扱いと、邪魔になる条件を減らす公平の考え方を区別します。参加者の背景や経験にも違いがあります。',
 ],measures),
 access:trial([
  '読み上げや段差の少ない入口を考えることと、意見が決定に届いているかを調べることを同じ一つの点検として扱う',
  '掲示を読み上げで操作できるようにするのはアクセシビリティを上げる例。会合で届いた案を実際の決定に含める手続きを作るのは包摂を進める例',
  '会合の決定に関われる人が増えれば、どんな人も掲示を操作できるかを調べなくてよい',
 ],1,[
  '建物や道具を使えることと、その後も活動に関われることは両方必要です。それぞれ確かめます。',
  '技術や環境の障壁を減らしてアクセスを支え、意見が決定に届く方法も整えて包摂を進めます。',
  '決定に参加できても、入口、掲示の操作、読みやすさなどに別の障壁が残る場合があります。',
 ],measures),
 release:trial([
  '本人が伝えた表記と公開範囲で試す。受付で参加できたか、他の人に何が見えたか、変更の希望を出せるかを別々に確かめる',
  '登録件数が増えれば、どんな名前でも受付できて、公開先も本人の希望どおりと考える',
  '受付で困った人からは、試すのに必要かどうかを問わず、生まれた土地、家族、身元を全て記録する',
 ],0,[
  '受付に含まれる前提を見つけ、本人にどう見えるかと、関わる人の条件を試します。別の方法が必要なときに知らせられる窓口も用意します。',
  '件数だけでは、本来の名前で入れたか、誰に公開されたか、諦めた人がいなかったかは分かりません。',
  '設計の条件を本人と確かめる際も、関係する希望だけを聞き、必要な範囲で扱います。',
 ],before),
};
