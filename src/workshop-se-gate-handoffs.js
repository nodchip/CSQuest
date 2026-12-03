import { changingConditions, measurement } from './workshop-measurements.js';

const releases={
 previous:['いつもの机','A','前の記録で使える','前の係の控え'],
 candidate:['用意したばかりの机','B','旧い記録を移した結果がまだない','なし'],
 checked:['前の控えも試した机','B','旧い記録から移し、返事を出せた','この机の印と一致'],
};
const promote = measurement('工房で使う机を次の係に渡します。印がついた机で、今までの控えも読める結果があるか、一台ずつ確かめよう。',
 [['release','引き継ぐ机',Object.fromEntries(Object.entries(releases).map(([key,[label]])=>[key,label]))]],
 ({release})=>{
  const [,record,legacy,proof]=releases[release];
  return [['帳面の書き方',record],['以前からある控え',legacy],['机を試した控え',proof]];
 },Object.keys(releases).map(release=>({release})));

const revert = measurement('新しい机を一つの窓口に渡したら、返事が止まりました。前の机に戻す時に、帳面も前と同じ書き方で開けるか調べよう。',
 [['option','窓口へ戻すもの',{table:'前の机だけ戻す',both:'前の机と、前の机で読めるよう控えた帳面を戻す'}],
  ['stored','今の帳面',{a:'以前の書き方の控え',b:'新しい机で書いた控え'}]],
 ({option,stored})=>{
  const works=option==='both'||stored==='a';
  return [['前の机で読めるか',works?'案内をまた出せる':'机を戻しても帳面が開かない'],
   ['引き継いだ後に確かめること',option==='both'?'最初の控え以降に受けた用件を確かめ直す':'控えを読む係へ連絡する']];
 },[{option:'table',stored:'a'},{option:'table',stored:'b'},{option:'both',stored:'b'}]);

const status = measurement('西門の案内を更新します。何も通らない入口の札と、港との便が止まっている時で、旅人にどう知らせるか確かめよう。',
 [['gate','持ってきた入口の札',{west:'西門',unknown:'この辺りにはない門'}],
  ['notice','係が読める記録',{fresh:'今の通行止めを係が確認した',old:'今は連絡が途切れ、昼に写した控えだけ',none:'今は連絡が途切れ、控えもない'}]],
 ({gate,notice})=>{
  const response=gate==='unknown'?'入口の名前が見つからない。西門と東門から選べる':
   notice==='fresh'?'今は西門が閉じている。東門へ向かう':notice==='old'?'昼の控えでは西門は閉じている。今の状態は未確認':
   '今は西門の状態を確認できない。係のいる広場を案内する';
  return [['旅人に伝えたこと',response],['新しい通行止めとして記録したか',gate==='west'&&notice==='fresh'?'記録した':'元の帳面を維持した']];
 },[{gate:'west',notice:'fresh'},{gate:'unknown',notice:'fresh'},{gate:'west',notice:'old'},{gate:'west',notice:'none'}]);

const rounds = [
 {hour:11,event:'closed',shown:true},{hour:12,event:'delay',shown:false},
 {hour:13,event:'delay',shown:false},{hour:14,event:'closed',shown:true},
];
const operation = measurement('港の四回分の控えを読み、今の案内が届いた時刻と届かなかった時刻を探します。間に合わなかった二回に対して、以前の写しに目印を付ける試しを足そう。',
 [['view','係が読み直すもの',{shown:'現在の知らせが届いた控え',delayed:'今の知らせが届かなかった控え',next:'次の試しのために決めたこと'}]],
 ({view})=>{
  if(view==='next')return [['再び確かめる場面','昼の控えの時刻を出し、現在は未確認と伝える'],['止めるときの連絡先','窓口と港の掲示係']];
  const selection=rounds.filter(({shown})=>shown===(view==='shown'));
  return [['控えの数',selection.length+'件'],['時刻',selection.map(({hour})=>hour+'時').join('、')]];
 },[{view:'shown'},{view:'delayed'},{view:'next'}]);

const signs={
 closed:{line:'西門は閉鎖中です。',route:false},
 route:{line:'西門は閉鎖中です。東門は広場の右の道です。',route:true},
};
const visitors=[
 {name:'カナ',knows:true},{name:'ユキ',knows:false},{name:'ナギ',knows:false},
];
function signTest({sign,test,light='day'}){
 const notice=signs[sign];
 if(test==='script')return [['掲示に載った文',notice.line],['西門が閉じたことを伝えたか','伝えた']];
 const available=visitors.filter(person=>person.knows||(notice.route&&light==='day'));
 return [['東門へ向かえた人数',available.length+'人 / 3人'],
  ['東門へ向かった旅人',available.map(person=>person.name).join('、')],
  ['試した時刻',light==='day'?'昼の広場':'明かりを落とした広場']];
}
const condition = measurement('広場に「西門は閉鎖中です」と掲げました。決めた文を読めることと、広場に来た旅人が東門へ向かえることを比べよう。',
 [['sign','広場の札',{closed:'西門が閉じたことだけ伝える',route:'西門と、東門へ曲がる道を伝える'}],
  ['test','確かめること',{script:'決めてあった文を読めるか',walk:'三人が東門へ向かえるか'}]],
 signTest,[{sign:'closed',test:'script'},{sign:'closed',test:'walk'},{sign:'route',test:'walk'}]);

const inDark = measurement('東門への道に「広場の右」と足しました。昼と、道が見えづらい日で、同じ札で東門に向かえた人数を調べよう。',
 [['light','広場の明るさ',{day:'明るい昼',dark:'道が見えづらい夕方'}]],
 ({light})=>signTest({sign:'route',test:'walk',light}),[{light:'day'},{light:'dark'}]);

export const seGateHandoffs={
 'workshop-promote-a-tested-build-with-a-versioned-handoff-and-a-recovery-plan':changingConditions([promote,revert]),
 'workshop-use-operational-feedback-to-keep-a-route-information-service-resilient':changingConditions([status,operation]),
 'workshop-verify-a-gate-notice-against-its-specification-and-validate-the-need':changingConditions([condition,inDark]),
};
