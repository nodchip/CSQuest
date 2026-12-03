import {changingConditions,measurement,playEvents} from './workshop-measurements.js';

const hex=(word,n)=>word.toString(16).toUpperCase().padStart(n,'0');
const signExtend=(word,width)=>word<<(32-width)>>(32-width);
const compressions={long:'四枠の札',short:'二枠の札'};
const providers={basic:'四枠の札を読む台',mixed:'二枠と四枠の札を読む台'};
const addOneForms={long:[0x00128293,4],short:[0x0285,2]};
const formLength=measurement('いま作業皿に3とあります。この皿に1を足す札を、四枠の札と二枠の札で渡します。両方の台で札を読めるか、読んだときに同じ数が出るか試そう。',
  [['form','渡す札',compressions],['bench','札を読む台',providers]],({form,bench})=>{
    const [word,width]=addOneForms[form];
    const delta=form==='long'?word>>20:signExtend(((word>>>12)&1)<<5|((word>>>2)&31),6);
    return [['札に刻んだ印',hex(word,width*2)],['札が使う枠',width],['読んだあとの作業皿',form==='short'&&bench==='basic'?'この台では読めない':3+delta]];
  },[{form:'long',bench:'basic'},{form:'short',bench:'basic'},{form:'short',bench:'mixed'},{form:'long',bench:'mixed'}]);

const mixedBytes=Uint8Array.of(0x93,0x82,0x12,0x00,0x85,0x02,0x93,0x02,0xb3,0x07,0x85,0x02);
const candidates=[0,2,4,6,8,10];
const walkStart=()=>({path:[],next:0,guess:null,last:null});
const mixedWalk={
  prompt:'棚に長さの違う札が詰めてあります。いちばん端の印で、次に何枠進むかを計算します。0番から順に、次の札の先頭を見つけよう。札の途中を選んだときに何が起きるかも調べてね。',
  controls:{...Object.fromEntries(candidates.map(p=>['spot:'+p,p+'番を札の先頭として読む'])),reset:'棚の0番に戻る'},
  start:walkStart,
  send(s,a){
    if(a==='reset')return {...walkStart(),note:'棚の先頭に戻りました。'};
    const spot=Number(a.split(':')[1]);
    if(spot!==s.next)return {...s,guess:spot,note:spot+'番は今読む札の先頭ではありません。直前の札の長さを見ましょう。'};
    const width=(mixedBytes[spot]&3)===3?4:2;
    return {path:[...s.path,spot],last:width,next:spot+width,guess:null,note:spot+'番の札は'+width+'枠使います。'};
  },
  read:s=>[['読んだ先頭の位置',s.path.join('、')||'まだ読んでいない'],['最後に読んだ札の幅',s.last??'まだ分からない'],
    ['次の位置',s.next+'番'],['選んだ位置が先頭でなかった試行',s.guess===null?'なし':s.guess+'番']],
  checks:{'札の途中を選んで調べる':s=>s.guess!==null,
    '四枚の札をすべて順に読む':s=>s.next===mixedBytes.length},
};
const operandStyles={stack:'重ねた札を上から二枚取る',acc:'作業皿と赤の棚を使う',two:'青の皿へ赤の皿の数を足す',three:'赤と青の皿を足して白の皿に置く'};
const operands=measurement('赤に6、青に7、白に0を書きました。二枚の数の札をどこから取り、足した数をどこへ戻すかは、渡す指図で変わります。四つの方法で、はじめの札や皿がどう残るかを見よう。',
  [['style','指図の書き方',operandStyles]],({style})=>{
    const red=6,blue=7,stack=[red,blue],result=red+blue;
    const lines={
      stack:[0,'上から'+stack.reverse().join('と')+'を取り、'+result+'を上に置いた'],
      acc:[1,'作業皿に'+result+'、赤の棚は'+red+'のまま'],
      two:[2,'青の皿に'+result+'、赤は'+red+'のまま'],
      three:[3,'白の皿に'+result+'、赤'+red+'と青'+blue+'はそのまま'],
    };
    const [named,read]=lines[style];
    return [['札に書いた場所の数',named],['足したあと',read]];
  },Object.keys(operandStyles).map(style=>({style})));
const routeLength=measurement('四枚の指図を、すべて四枠の札で作る場合と、使える二枚を二枠の札に替える場合で比べます。二枠の札は、自分の皿へ足す指図にだけ使えます。',
  [['format','札を作る決まり',{four:'すべて四枠',mixed:'短くできる二枚だけ二枠',all:'すべて二枠'}]],({format})=>{
    const widths={four:[4,4,4,4],mixed:[4,2,4,2],all:[2,2,2,2]}[format];
    const shortUsed=widths.filter(n=>n===2).length;
    const fits=shortUsed<=2;
    return [['棚で使う枠',fits?widths.reduce((total,n)=>total+n,0):'すべての札を作れない'],['四枚とも指図を渡せたか',fits?'四枚とも使えた':'二枚が別の皿を使うため、短い札では作れない']];
  },['four','mixed','all'].map(format=>({format})));
const walkTest=playEvents([mixedWalk]);
const lengthTests=changingConditions([formLength,operands,routeLength]);
const lengthType=i=>i===1?walkTest:lengthTests;
const lengthIndex=i=>[0,0,1,2][i];

const names={5:'白の皿',6:'赤の皿',7:'青の皿'};
const words={add:0x007302b3,shift:0xffc30293,load:0xffc32283,store:0x00732623};
function decodePlate(word){
  const opcode=word&0x7f,rd=(word>>>7)&31,rs1=(word>>>15)&31,rs2=(word>>>20)&31;
  if(opcode===0x33)return {kind:'add',rd,rs1,rs2};
  if(opcode===0x23)return {kind:'store',rs1,rs2,delta:signExtend(((word>>>25)<<5)|rd,12)};
  return {kind:opcode===0x13?'shift':'load',rd,rs1,delta:word>>20};
}
const arrival=measurement('指図の札にある三つの皿の欄を調べます。赤と青を足して白に書く指図と、白と赤を足して青に書く指図を比べ、どの皿の数が変わったか確かめてね。',
  [['plate','皿を選ぶ欄',{white:'赤と青を使い、白に置く',blue:'白と赤を使い、青に置く'}]],({plate})=>{
    const word=plate==='white'?words.add:0x006283b3;
    const {rd,rs1,rs2}=decodePlate(word);
    const values={5:0,6:6,7:7};
    values[rd]=values[rs1]+values[rs2];
    return [['札に刻んだ印',hex(word,8)],['使った皿',[names[rs1],names[rs2]].join('、')],['書き込んだ皿',names[rd]],['白・赤・青の皿',Object.values(values).join('、')]];
  },[{plate:'white'},{plate:'blue'}]);
const offsets=measurement('二枚の指図に「4つ前」と読める欄があります。一枚は赤の皿の数から4を引き、もう一枚は赤の皿の数から4つ前にある棚を読みます。赤の皿に100を置いて、どちらも白の皿で答えを確かめよう。',
  [['work','札の仕事',{shift:'赤の皿の数から引く',load:'棚の数を取る'}]],({work})=>{
    const {delta}=decodePlate(words[work]);
    const number=100+delta,ledger={96:21};
    return [['札に刻んだ印',hex(words[work],8)],['4つ前で計算した数',number],['白の皿に置いた数',work==='load'?ledger[number]:number]];
  },[{work:'shift'},{work:'load'}]);
const storePlate=measurement('青に27、赤に100を書きました。「赤の数から12先に進み、青の数を棚に置く」札を動かします。書く位置が12先と8先で違ったとき、棚をもう一度読んで比べよう。',
  [['distance','赤から進む枠',{twelve:'12先',eight:'8先'}]],({distance})=>{
    const original=words.store;
    const word=distance==='twelve'?original:(original&~0xf80)|(8<<7);
    const {rs1,rs2,delta}=decodePlate(word);
    const input={6:100,7:27};
    const ledger={[input[rs1]+delta]:input[rs2]};
    return [['札に刻んだ印',hex(word,8)],['棚への書き付け',input[rs1]+delta+'番に'+input[rs2]],['112番の棚の数',ledger[112]??'空いている'],['赤と青の皿',[input[6],input[7]].join('、')]];
  },[{distance:'twelve'},{distance:'eight'}]);
const inspectPlate=measurement('工房の書き手は、指図の短い覚え書きも欄外に添えます。同じ加算を別の覚え書きで写した場合と、違う書き方を使う台に渡した場合を比べよう。',
  [['note','札の欄外に書く覚え書き',{east:'東の係が使う',west:'西の係が使う'}],['bench','札の印を読む決まり',{ours:'この工房の台',others:'別の台'}]],
  ({note,bench})=>{
    const {rd,rs1,rs2}=decodePlate(words.add);
    return [['書き手の覚え書き',note==='east'?'東の係が使う':'西の係が使う'],
      ['札に刻んだ印',hex(words.add,8)],['台が読んだ指図',bench==='ours'?names[rs1]+'と'+names[rs2]+'を足し'+names[rd]+'へ置く':'この台では読めない']];
  },[{note:'east',bench:'ours'},{note:'west',bench:'ours'},{note:'west',bench:'others'}]);

const temps={cold:'19度',warm:'20度'};
const boundRules={clear:{goRight:t=>t>=20,side:'部屋が20度以上かを比べる'},bench:{goRight:t=>t>19,side:'19より大きいかを比べる'},slip:{goRight:t=>t>=19,side:'19以上かを比べる'}};
function shutterResult(t,rule){
  const right=boundRules[rule].goRight(t);
  return {right,opening:right?2:4+1};
}
const ways=measurement('「20度より低ければ寒いときの道へ」と、台が使う「19より大きければ暖かいときの道へ」を試します。違う読み方の「19以上」も使ってみて、19度と20度で行く道が同じか調べよう。',
  [['temp','部屋の温度',temps],['rule','二つの道の分かれ方',{clear:'見張りの決まり',bench:'台に刻まれた指図',slip:'19度ちょうども暖かい方へ回す'}]],
  ({temp,rule})=>{
    const reading=temp==='cold'?19:20;
    const {right,opening}=shutterResult(reading,rule);
    return [['比べたこと',boundRules[rule].side],['進んだ道',right?'暖かいときの道':'寒いときの道'],['開ける目盛り',opening]];
  },[{temp:'cold',rule:'clear'},{temp:'warm',rule:'clear'},{temp:'warm',rule:'bench'},{temp:'cold',rule:'bench'},{temp:'cold',rule:'slip'}]);
const setting=measurement('風よけには、寒いときの控えに4、暖かいときの控えに2とあります。寒いときは1を足してから開ける決まりです。温度を変え、どの控えからどんな数を取るか調べよう。',
  [['temp','部屋の温度',temps]],({temp})=>{
    const {right,opening}=shutterResult(temp==='cold'?19:20,'bench');
    return [['開いた控え',right?'暖かいときの控え':'寒いときの控え'],['控えにあった数',right?2:4],['開ける目盛り',opening]];
  },['cold','warm'].map(temp=>({temp})));
const shutterSteps={
  prompt:'19度のときの仕事を順に進めます。温度を読み、進んだ先の控えを開き、数字を使って、最後に風よけに合図を渡します。合図を先に渡したらどうなるかも試してね。',
  controls:{measure:'部屋の温度を読む',choose:'二つの道を選ぶ',open:'控えを読み、必要なら1を足す',write:'風よけへ合図を渡す'},
  start:()=>({stage:0,early:false}),
  send(s,a){
    const accepted=['measure','choose','open','write'];
    if(a==='write'&&s.stage<3)return {...s,early:true,note:'先に温度と控えを確かめましょう。風よけはまだ動きません。'};
    if(a!==accepted[s.stage])return {...s,note:'いまの温度と目盛りを確認し、次に進める仕事を選びましょう。'};
    return {...s,stage:s.stage+1,note:['温度を読みました。','寒いときの道を選びました。','控えの4に1を足しました。','風よけを目盛り5まで開きました。'][s.stage]};
  },
  read:s=>[['部屋の温度',s.stage?'19度':'まだ読んでいない'],['選んだ道',s.stage>=2?'寒いときの道':'まだ選んでいない'],
    ['控えから分かった目盛り',s.stage>=3?shutterResult(19,'bench').opening:'まだない'],
    ['風よけ',s.stage>=4?'目盛り5まで開いた':'動いていない']],
  checks:{'先に風よけを動かせるか':s=>s.early,'温度を読み、進む道を選ぶ':s=>s.stage===2,'目盛りを調べ、風よけに合図する':s=>s.stage===4},
};
const fittings=measurement('見本の控え、棚の口につながった風よけ、風よけ専用の口を使います。試し書きができる場所と、風よけに届く場所は同じか調べよう。',
  [['tool','合図を書き込む先',{paper:'見本の控え',device:'棚につながった風よけ',port:'風よけ専用の口'}],['method','使う道具',{ink:'棚に書く道具',lever:'専用の口を動かす道具'}]],
  ({tool,method})=>{
    if(tool==='paper'&&method==='ink')return [['合図','控えに5と書いた'],['風よけ','動かなかった']];
    if((tool==='device'&&method==='ink')||(tool==='port'&&method==='lever'))return [['合図','風よけに5の合図が届いた'],['風よけ','目盛り5まで開いた']];
    return [['合図','その道具の合図は受け付けない'],['風よけ','動かなかった']];
  },[{tool:'paper',method:'ink'},{tool:'device',method:'ink'},{tool:'port',method:'ink'},{tool:'port',method:'lever'}]);
const shutterEvents=playEvents([shutterSteps]);
const shutterTrials=changingConditions([ways,setting,fittings]);
const shutterType=i=>i===2?shutterEvents:shutterTrials;
const shutterIndex=i=>[0,1,0,2][i];

const shelfBase=128,shelfEntries=[12,18,23,29],width=4;
const rules={literal:'目印に書いた−4を足す',two:'二つの皿の数を足す',shelf:'皿の数から4枠戻って棚を読む',path:'今の道しるべから16枠進む'};
const places=measurement('皿に128と置いています。「−4を足す札」と「4つ前の棚を読む札」では、同じ−4でも答えが変わります。皿を二つ使う札と、道しるべから進む札も比べよう。',
  [['rule','使う札',rules]],({rule})=>{
    const effect={literal:['数の計算',shelfBase-4],two:['二つの皿',shelfBase+7],
      shelf:['124番の棚',7],path:['いまの道しるべは4番',4+16+'番の道しるべへ進む']}[rule];
    return [['基準にしたもの',effect[0]],['札を使った結果',effect[1]]];
  },Object.keys(rules).map(rule=>({rule})));
const slots=measurement('128番から四つの棚が並び、品物の数は一つに四枠ずつ使います。先頭から「三つ先」と、先頭から「三枠先」を、同じ通り方で探せるか比べよう。',
  [['where','探す位置',{first:'先頭',third:'棚三つ先',threeCells:'枠三つ先'}]],({where})=>{
    const offset={first:0,third:3*width,threeCells:3}[where];
    const spot=shelfBase+offset;
    return [['たどり着いた場所',spot+'番'],['そこから読める数',offset%width?'一つの棚の先頭ではない':shelfEntries[offset/width]]];
  },['first','third','threeCells'].map(where=>({where})));
const follow=measurement('はじめに124番の棚を読んで、零なら4番の道しるべから16枠先の所へ向かいます。零でなければ棚が四つ並ぶところを調べてから、同じ道しるべへ向かいます。',
  [['record','124番の棚の控え',{has:'7と書く',empty:'零と書く'}]],({record})=>{
    const initial=record==='empty'?0:7;
    const target=4+16;
    const list=[0,4],at=initial===0?target:8;
    for(let pos=at;pos<target;pos+=4)list.push(pos);
    list.push(target);
    const answer=initial===0?initial:shelfEntries[3];
    return [['分かれた直後に進む場所',at+'番'],['通った目印',list.join('、')],['最後に皿へ置いた数',answer]];
  },['has','empty'].map(record=>({record})));
const allowed=measurement('並ぶ四つの棚から品物を読めるのは、棚一つ分の四枠がそろい、読む許しがあるときです。棚の先頭と途中、列のすぐ外、閉まった棚を試してね。',
  [['spot','調べる場所',{inside:'三つ先の棚の先頭',crooked:'三つ先の棚の途中',outside:'列を一つ越えた場所'}],['door','棚を読む許し',{allow:'許しがある',deny:'許しがない'}]],
  ({spot,door})=>{
    const delta={inside:3*width,crooked:3*width+1,outside:4*width}[spot];
    const misaligned=delta%width!==0;
    const outside=delta>=shelfEntries.length*width;
    const reason=misaligned?'棚の先頭と合わない':outside?'棚の列を越えている':door==='deny'?'その棚を読む許しがない':'その棚から'+shelfEntries[delta/width]+'を読んだ';
    return [['たどり着いた場所',shelfBase+delta+'番'],['棚からの返事',reason]];
  },[{spot:'inside',door:'allow'},{spot:'inside',door:'deny'},{spot:'crooked',door:'allow'},{spot:'outside',door:'allow'}]);

export const workshopInstructionShelves={
  'workshop-find-where-each-instruction-begins':{
    prompts:[formLength.prompt,mixedWalk.prompt,operands.prompt,routeLength.prompt],
    start:i=>lengthType(i).start(lengthIndex(i)),
    controls:i=>lengthType(i).controls(lengthIndex(i)),
    apply:(s,a,i)=>lengthType(i).apply(s,a,lengthIndex(i)),
    view:(s,i)=>lengthType(i).view(s,lengthIndex(i)),
    complete:(i,s)=>lengthType(i).complete(lengthIndex(i),s),
    pending:(i,s)=>lengthType(i).pending(lengthIndex(i),s),
  },
  'workshop-read-the-fields-on-an-instruction-plate':changingConditions([arrival,offsets,storePlate,inspectPlate]),
  'workshop-turn-a-rule-into-orders-for-the-shutter':{
    prompts:[ways.prompt,setting.prompt,shutterSteps.prompt,fittings.prompt],
    start:i=>shutterType(i).start(shutterIndex(i)),
    controls:i=>shutterType(i).controls(shutterIndex(i)),
    apply:(s,a,i)=>shutterType(i).apply(s,a,shutterIndex(i)),
    view:(s,i)=>shutterType(i).view(s,shutterIndex(i)),
    complete:(i,s)=>shutterType(i).complete(shutterIndex(i),s),
    pending:(i,s)=>shutterType(i).pending(shutterIndex(i),s),
  },
  'workshop-use-the-right-starting-point-for-an-address':changingConditions([places,slots,follow,allowed]),
};
