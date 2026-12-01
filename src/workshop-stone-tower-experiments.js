import {changingConditions,measurement} from './workshop-measurements.js';
import {colorGrid} from './workshop-graphics-experiments.js';

const dark=[39,50,64],blue=[113,171,222],gold=[224,179,99],red=[217,111,93],green=[113,177,141];
const legal=(stones,rule)=>rule.filter(take=>take<=stones);
function winningMoves(stones,rule) {
  const table=[[]];
  for(let count=1;count<=stones;count++)table.push(legal(count,rule).filter(take=>!table[count-take].length));
  return table;
}
function playStones(stones,take,rule,reply='best') {
  const table=winningMoves(stones,rule);
  const moves=[];
  let player=0;
  while(stones>0){
    const allowed=legal(stones,rule);
    const count=moves.length===0?take:reply==='first'&&player===1?allowed[0]:table[stones][0]??allowed[0];
    stones-=count;
    moves.push((player?'相手':'自分')+'が'+count+'個取り、'+stones+'個残り');
    player=1-player;
  }
  return {moves,winner:player?'自分':'相手'};
}
const taking=['take','最初に取る石',{1:'一個',2:'二個'}];
const rules={regular:[1,2],changed:[1,3]};
const ruleField=['rule','一度に取れる石',{regular:'一個か二個',changed:'一個か三個'}];
function stoneReadings({winner,moves}) {
  return [['石を取った順',moves.join(' → ')],['最後に勝った人',winner]];
}
const stones=changingConditions([
  measurement('石が五個あります。一度に一個か二個を取り、交代します。石がなくて取れない番になった人が負けです。自分の最初の一手を変えて、相手も勝とうとする場合にどちらが勝つか試します。',[
    taking,
  ],({take})=>stoneReadings(playStones(5,Number(take),rules.regular)),
  [{take:1},{take:2}],({take})=>{
    const pieces=Array.from({length:5},(_,index)=>index<5-Number(take)?gold:dark);
    return colorGrid(pieces,5,'最初の一手の後に残った石。取った順と勝敗は下に表示します。',21);
  }),
  measurement('祭りの係から、初めの一手は二個取るという控えをもらいました。今は一個か二個ですが、一個か三個に決まりが変わったら、その控えは使えるでしょうか。石が残り五個のときの勝敗も数え直します。',[
    ruleField,
  ],({rule})=>{
    const table=winningMoves(5,rules[rule]);
    return [['控えの「二個取る」',rules[rule].includes(2)?'今回も取れる':'今の決まりでは取れない'],
      ['五個から勝てる取り方',table[5].length?table[5].join('個か')+'個取る':'相手が勝つ手を選ぶと勝てない']];
  },[{rule:'regular'},{rule:'changed'}]),
  measurement('工房では、最初の一局の結果だけ写す場合、石が六個のときの勝敗を調べる場合、零から六個まですべて確かめる場合を比べます。石が四個の盤を渡されたとき、どの帳面に答えがあるでしょうか。',[
    ['scope','帳面に残す範囲',{one:'六個から一度遊んだ記録',start:'六個で始めたときの勝敗',whole:'零個から六個までの勝敗と取る数'}],
  ],({scope})=>{
    const table=winningMoves(6,rules.regular);
    if(scope==='one')return [['六個で始めた一局',playStones(6,1,rules.regular,'first').winner+'が勝った'],['四個のとき','勝てる手を書いていない']];
    const start=['六個から両方が勝とうとする場合',table[6].length?'先に取る人が勝つ':'先に取る人が負ける'];
    if(scope==='start')return [start,['四個のとき','勝てる手を書いていない']];
    return [start,['四個のとき',table[4].join('個か')+'個取れば勝てる'],['調べた石の数',table.map((_,i)=>i).join('、')]];
  },[{scope:'one'},{scope:'start'},{scope:'whole'}]),
  measurement('五個の盤で、石が多く残る一手だけを調べる場合と、相手の手を含めて最後まで調べる場合を比べます。選んだ手をそのまま盤で試します。',[
    ['order','初めの手を決める方法',{more:'石が多く残る札を一つ残す',reply:'相手の返し手まで調べる'}],
  ],({order})=>{
    const take=order==='more'?1:winningMoves(5,rules.regular)[5][0];
    return [['最初に取った石',take+'個'],...stoneReadings(playStones(5,take,rules.regular))];
  },[{order:'more'},{order:'reply'}]),
]);

const practiceBook={A:{wins:12,visits:16},B:{wins:2,visits:4}};
function nextPractice(book,rule) {
  const total=Object.values(book).reduce((sum,row)=>sum+row.visits,0);
  const marks=Object.entries(book).map(([name,{wins,visits}])=>[name,rule==='volume'?visits:
    wins/visits+(rule==='explore'?Math.sqrt(2*Math.log(total)/visits):0)]);
  return {marks,chosen:marks.reduce((best,row)=>row[1]>best[1]?row:best)[0],total};
}
function recordPractice(style) {
  const trial=nextPractice(practiceBook,'explore').chosen;
  const played=playStones(6,trial==='A'?1:2,rules.regular,style);
  return {...played,trial,book:{...practiceBook,[trial]:{
    wins:practiceBook[trial].wins+Number(played.winner==='自分'),visits:practiceBook[trial].visits+1,
  }}};
}
const bookReadings=book=>Object.entries(book).map(([name,row])=>[name+'の札',row.wins+'勝／'+row.visits+'局']);
const practice=changingConditions([
  measurement('祭りの石取りです。一個取る札Aは十六局で十二勝、二個取る札Bは四局で二勝でした。勝った割合だけで練習する手を決める場合と、まだ少ないほうにも点を足して決める場合を比べましょう。',[
    ['policy','次に練習する手を決める',{rate:'これまでに勝った割合を比べる',explore:'まだ試した回数が少ない札にも点を足す'}],
  ],({policy})=>{
    const {marks,chosen}=nextPractice(practiceBook,policy);
    return [...marks.map(([name,value])=>[name+'の練習札についた点',value.toFixed(3)]),['次に練習する手',chosen]];
  },[{policy:'rate'},{policy:'explore'}],({policy})=>{
    const {chosen}=nextPractice(practiceBook,policy);
    return colorGrid(['A','B'].map(name=>name===chosen?gold:blue),2,'左は一個取る札A、右は二個取る札B。ついた点は下に表示します。',26);
  }),
  measurement('回数の少ない手を開いて、六個の石から一局練習します。相手が最初の候補を選び続けたときと、勝つ手があるたびに選んだときを比べ、使った手の札にだけ結果を書き込みます。',[
    ['style','練習で相手が返す手',{first:'取れる中で一番少なく取る',best:'勝つ手があれば選ぶ'}],
  ],({style})=>{
    const {book,trial,winner,moves}=recordPractice(style);
    return [['試した手',trial],['石を取った順',moves.join(' → ')],['勝った人',winner],
      ...bookReadings(book),['練習の合計',nextPractice(book,'volume').total+'局']];
  },[{style:'first'},{style:'best'}]),
  measurement('練習の時間が終わりました。さっき勝った一局を付け足した帳面から、次の練習に回す手と、本番で使う手をそれぞれ選んでみます。本番は、より多く試した札を使うという決まりです。',[
    ['purpose','札を使う場面',{practice:'もう一局練習する',final:'本番で駒を置く'}],
  ],({purpose})=>{
    const {book}=recordPractice('first');
    return [...bookReadings(book),['選んだ手',nextPractice(book,purpose==='practice'?'explore':'volume').chosen]];
  },[{purpose:'practice'},{purpose:'final'}]),
]);

const towers=['A','B','C'];
const pigments={red:'赤',green:'緑'};
const colors=kind=>[['red','green'],['red','green'],kind==='free'?['red','green']:['green']];
const showColors=items=>items.map(color=>pigments[color]).join('・')||'なし';
function paint(domains) {
  const trail=[];
  function next(chosen) {
    if(chosen.length===towers.length)return chosen;
    for(const color of domains[chosen.length]){
      trail.push(towers[chosen.length]+'に'+pigments[color]);
      if(color===chosen.at(-1))continue;
      const assignment=next([...chosen,color]);
      if(assignment)return assignment;
    }
    return null;
  }
  return {assignment:next([]),trail};
}
function narrow(domains,passes) {
  const choices=domains.map(domain=>[...domain]);
  for(const [from,to] of [[1,2],[0,1]].slice(0,passes)){
    choices[from]=choices[from].filter(color=>choices[to].some(other=>other!==color));
  }
  return choices;
}
const colorReadings=domains=>domains.map((domain,i)=>[towers[i]+'の色の候補',showColors(domain)]);
const finalColors=assignment=>assignment?assignment.map((color,i)=>towers[i]+'は'+pigments[color]).join('、'):'決まらなかった';
const tower=changingConditions([
  measurement('A、B、Cの順に三つの塔が並び、隣同士の色を変えます。Cには緑しかないときと、赤も使えるときに、CがBにどんな色を残せるか調べます。',[
    ['stock','Cに届いた灯り',{limited:'緑の灯りだけ',free:'赤と緑の灯り'}],
  ],({stock})=>{
    const domains=colors(stock);
    return [...colorReadings(domains),['Cと違う色を持てるBの候補',showColors(narrow(domains,1)[1])]];
  },[{stock:'limited'},{stock:'free'}],({stock})=>
    colorGrid(colors(stock).flatMap(domain=>[domain.includes('red')?red:dark,domain.includes('green')?green:dark]),2,
      '上からA、B、C。各段の左は赤、右は緑。名前でも色の候補を示します。',22)),
  measurement('Cには緑しかありません。Aから一つずつ決め、赤を先に試すと、決め直す場所が出てきます。Aでどちらを先に試すかを変えて、色が決まるまでの跡を比べましょう。',[
    ['first','Aで先に手に取る色',pigments],
  ],({first})=>{
    const domains=colors('limited');
    if(first==='green')domains[0].reverse();
    const {trail,assignment}=paint(domains);
    return [['色を試した順',trail.join(' → ')],['試した回数',trail.length+'回'],['決まった色',finalColors(assignment)]];
  },[{first:'red'},{first:'green'}]),
  measurement('色を決める前に、隣に置ける違う色が一つもない候補を外します。Cを見てBを絞ったあと、Bを見てAも絞れるでしょうか。そのあと色を一つずつ決める回数を数えます。',[
    ['passes','色を決める前に見る場所',{0:'先には絞らない',1:'Cの色に合わないBの色を外す',2:'Bが絞れたら、Aも見直す'}],
  ],({passes})=>{
    const domains=narrow(colors('limited'),Number(passes));
    const {trail,assignment}=paint(domains);
    return [...colorReadings(domains),['色の組み合わせ',domains.reduce((product,domain)=>product*domain.length,1)+'通り'],
      ['色を決めるときの試行',trail.length+'回'],['決まった色',finalColors(assignment)]];
  },[{passes:0},{passes:1},{passes:2}]),
]);

export const workshopStoneTowerExperiments={
  'workshop-fill-the-endgame-tray-before-claiming-a-game-is-solved':stones,
  'workshop-use-another-practice-game-before-picking-the-festival-move':practice,
  'workshop-narrow-the-lantern-towers-colors-before-backtracking':tower,
};
