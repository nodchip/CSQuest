import {form,environment,countdown} from './workshop-rules-and-storage.js';
import {compareApply,compareWeakest} from './semantics-comparison.js';
import {inputs,rules,witnesses} from './workshop-possible-path-conditions.js';
import {changingConditions,measurement,playEvents} from './workshop-measurements.js';

const yes=ok=>ok?'はい':'いいえ';
const condition=s=>changingConditions([s]);
const event=s=>playEvents([s]);
function stages(scenes){
  return {
    prompts:scenes.map(s=>s.prompts[0]),start:i=>scenes[i].start(0),controls:i=>scenes[i].controls(0),
    apply:(s,a,i)=>scenes[i].apply(s,a,0),view:(s,i)=>scenes[i].view(s,0),
    complete:(i,s)=>scenes[i].complete(0,s),pending:(i,s)=>scenes[i].pending(0,s),
  };
}
const readActions=['read','add','write'];
const readLabels={read:'「lamp」の黒板の数を読む',add:'読んだ数に1を足す',write:'計算した数を黒板に書き戻す'};
const needAction={read:'もう一度読むには、作業を最初に戻します',add:'まず黒板の数を読みます',write:'書き戻す前に、1を足します'};
const assignmentStart=()=>({step:0,box:null,number:null,memory:{A:3,B:8},blocked:null});
const storage=stages([
  condition(measurement('「lamp」の黒板の数に1を足す指示を書きます。「=」と、足す前の数の名前を入れるか選び、指示が通るか試しましょう。この場面では黒板を書き換えません。',
    [['sign','書き戻す印「=」',{skip:'付けない',include:'付ける'}],['expression','足す前の数',{full:'「lamp」の数を使う',missing:'書かない'}]],
    ({sign,expression})=>{
      const instruction='lamp '+(sign==='include'?'= ':'')+(expression==='full'?'lamp ':'')+'+ 1';
      const result=form.test(instruction)?'合う':sign==='skip'?'書き戻す印「=」が足りない':'足す前の数が足りない';
      return [['指示の書き方',result],['黒板に書かれた数','3のまま']];
    },[{sign:'skip',expression:'full'},{sign:'include',expression:'full'},{sign:'include',expression:'missing'}])),
  event({
    prompt:'「lamp」の黒板の数を1増やします。数を読む、1を足す、黒板に書き戻す操作があります。どんな順番で行うか試しましょう。',
    controls:{...readLabels,reset:'最初の数に戻す'},
    start:assignmentStart,
    send(s,a){
      if(a==='reset')return {...assignmentStart(),note:'黒板を最初の数に戻しました。'};
      if(s.step===3)return {...s,note:'黒板に答えを書き戻しました。'};
      if(a!==readActions[s.step])return {...s,blocked:a,note:needAction[a]};
      const next={...s,step:s.step+1,blocked:null,note:'指示を1つ進めました。'};
      if(a==='read')return {...next,box:environment.lamp,number:s.memory[environment.lamp]};
      if(a==='add')return {...next,number:s.number+1};
      return {...next,memory:{...s.memory,[s.box]:s.number}};
    },
    read:s=>[['手元の数',s.number??'まだ読んでいない'],['黒板A',s.memory.A],['黒板B',s.memory.B],
      ['記録の状態',s.blocked?needAction[s.blocked]:s.step===3?'書いた':'作業中']],
    checks:{
      '計算前に書こうとして止まる':s=>s.blocked==='write'&&s.step===0,
      '黒板から読んだ数に1を足す':s=>s.step===2,
      '計算した数を黒板Aに書き戻す':s=>s.step===3,
    },
  }),
  condition(measurement(['部屋を変え、「lamp」と「shared」でどの数を読むか比べましょう。',
    '黒板Aには4、黒板Bには8が書いてあります。',
    '手前の部屋では「lamp」も「shared」も黒板Aを使います。',
    '奥の部屋では「lamp」が黒板Bを使い、「shared」は引き続き黒板Aを使います。'],
    [['room','黒板を使う部屋',{outside:'手前の部屋',inside:'奥の部屋'}]],({room})=>{
      const binding={...environment,lamp:room==='inside'?environment.reserve:environment.lamp};
      const memory={A:4,B:8};
      return [['「lamp」で読んだ数',memory[binding.lamp]],['「shared」で読んだ数',memory[binding.shared]]];
    },[{room:'outside'},{room:'inside'}])),
  condition(measurement('黒板に書いた数が0より大きい間、1ずつ引きます。初めが2の場合と0の場合で、何回引くか比べましょう。',
    [['start','最初の数',{two:'2から始める',empty:'0から始める'}]],({start})=>{
      const trace=countdown(start==='two'?2:0);
      return [['通った数',trace.map(row=>row[0]).join(' → ')],['減らした回数',(trace.length-1)+'回']];
    },[{start:'two'},{start:'empty'}])),
]);

const marks=[0,1,2,3];
const machineOps=['inc','double'];
const whole=mark=>machineOps.reduce((value,action)=>compareApply(action,value),mark);
const wheel=stages([
  event({
    prompt:'輪を印1から動かします。次の操作を一手ずつ出し、途中に止まった印も帳面に残してね。',
    controls:{advance:'次の札で輪を動かす',reset:'印1へ戻す'},
    start:()=>({trace:[1]}),
    send(s,a){
      if(a==='reset')return {trace:[1],note:'輪を印1へ戻した。'};
      const operation=machineOps[s.trace.length-1];
      if(!operation)return {...s,note:'二つの札を使い終えた。'};
      return {trace:[...s.trace,compareApply(operation,s.trace.at(-1))],note:'次の印へ輪を動かした。'};
    },
    read:s=>[['通った印',s.trace.join(' → ')]],
    checks:{'一つ進めたあとの印を記す':s=>s.trace.length===2,'二倍したあとの印も記す':s=>s.trace.length===3},
  }),
  condition(measurement('二つの操作をひと続きに動かします。初めの印を0から3まで替え、途中を止めずに最後の印を記そう。',
    [['start','最初の印',{zero:'0',one:'1',two:'2',three:'3'}]],
    ({start})=>[['最後の印',whole({zero:0,one:1,two:2,three:3}[start])]],['zero','one','two','three'].map(start=>({start})))),
  condition(measurement('最後に出したい印を決めます。0になる出発点と、2になる出発点を全部調べてね。',
    [['goal','最後の印',{zero:'0',two:'2'}]],({goal})=>{
      const mask=compareWeakest(machineOps,'zero');
      const start=marks.filter(mark=>goal==='zero'?mask&(1<<mark):whole(mark)===2);
      return [['最後が'+(goal==='zero'?0:2)+'になる出発点',start.join('、')]];
    },[{goal:'zero'},{goal:'two'}])),
  condition(measurement('二倍する仕掛けの入口へ、数字の札と「風が来た」と書いた知らせの札を渡します。札を見て使える方だけ動かそう。',
    [['card','渡す札',{mark:'数字の印1',note:'風が来たという知らせ'}]],({card})=>{
      const value=card==='mark'?1:'風が来た';
      return [['二倍する仕掛けに渡せる',yes(Number.isInteger(value))],
        ['動かした結果',Number.isInteger(value)?compareApply('double',value):'数字がないため動かない']];
    },[{card:'mark'},{card:'note'}])),
]);

const cargoStart=total=>({total,left:total,moved:0});
function move(state,record=1){
  if(state.left===0)return state;
  return {...state,left:state.left-1,moved:state.moved+record};
}
const agreed=s=>s.left>=0&&s.moved>=0&&s.left+s.moved===s.total;
const cargoLog=s=>[['残り',s.left],['運んだ数',s.moved],['帳面の合計',s.left+s.moved]];
const cargo=stages([
  condition(measurement('三つの荷を運びます。まだ荷を運んでいないときと、一つ運んだあとの帳面を比べよう。',
    [['moment','見る時点',{start:'運ぶ前',middle:'一つ運んだあと'}]],
    ({moment})=>cargoLog(moment==='start'?cargoStart(3):move(cargoStart(3))),[{moment:'start'},{moment:'middle'}])),
  condition(measurement('一つ運んだあと、もう一つ運びます。2回目に控えへ1つ足す場合と、誤って2つ足す場合を比べましょう。残りと控えを足すと、最初の3つに合いますか？',
    [['update','一つ運んだときの記録',{wrong:'二つ運んだと書く',good:'一つ運んだと書く'}]],({update})=>{
      const next=move(move(cargoStart(3)),update==='wrong'?2:1);
      return [...cargoLog(next),['最初の数と合う',yes(agreed(next))]];
    },[{update:'wrong'},{update:'good'}])),
  event({
    prompt:'空の棚を見たら、荷がないので仕事を始めずに終えます。次に三つの荷を一つずつ運び、空になったときの帳面を確かめよう。',
    controls:{empty:'空の棚を確かめる',full:'三つある棚を用意する',move:'荷を一つ運ぶ'},
    start:()=>({state:null}),
    send(s,a){
      if(a!=='move')return {state:cargoStart(a==='empty'?0:3),note:'棚の数を確かめた。'};
      if(!s.state||!s.state.left)return {...s,note:'運べる荷がない。'};
      return {state:move(s.state),note:'荷を一つ運び、帳面に一つ足した。'};
    },
    read:s=>s.state?[...cargoLog(s.state),['仕事は終わり',yes(s.state.left===0)]]:[['棚','まだ見ていない']],
    checks:{
      '空の棚では一つも運ばない':s=>s.state?.total===0,
      '三つの棚から一つ運ぶ':s=>s.state?.moved===1,
      '残りが0で、最初の数をすべて運んだ':s=>s.state?.total===3&&s.state.left===0&&agreed(s.state),
    },
  }),
  condition(measurement('帳面の合計を保ったままでも、荷を移さない手順では残りが減りません。待つだけの場合と、一つ移す場合を動かし、二つの確認を比べよう。',
    [['update','仕事',{wait:'荷を移さず手順を繰り返す',move:'一つずつ荷を移す'}]],({update})=>{
      const before=move(cargoStart(3)),after=update==='move'?move(before):before;
      return [['最初の数と合う',yes(agreed(after))],['残りが減った',yes(after.left<before.left)],['今の残り',after.left]];
    },[{update:'wait'},{update:'move'}])),
]);

const doors=['path','調べる道',{raised:'荷が3つ以上の道',low:'荷が3つ未満の道'}];
const conditions={negative:n=>n<0,four:n=>n===4,big:n=>n>6};
const foundWith=(path,result)=>witnesses(rules[path],conditions[result]);
function walk(n){
  const rule=rules.raised.guard(n)?rules.raised:rules.low;
  return [['通った道',rule.label],['帰りの荷',rule.run(n)]];
}
const pathWork=changingConditions([
  measurement('分かれ道のそれぞれの決まりを開きます。最初の荷を0から8の範囲で調べ、どの数で選んだ道へ進むか確認しよう。',
    [doors],({path})=>{
      const rule=rules[path];
      return [['通れる数',inputs.filter(rule.guard).join('、')],['道で起きること',path==='raised'?'荷を3つ預ける':'荷を2つ受け取る']];
    },[{path:'raised'},{path:'low'}]),
  measurement('通る道と、帰りの荷の条件を一緒に選びます。3つ以上の道で負になる荷、3つ未満の道で4になる荷と6を超える荷を探してね。',
    [doors,['result','帰りの荷',{negative:'0を下回る',four:'4になる',big:'6を超える'}]],({path,result})=>[
      ['当てはまる数',foundWith(path,result).join('、')||'なし'],
    ],[{path:'raised',result:'negative'},{path:'low',result:'four'},{path:'low',result:'big'}]),
  measurement('見つかった2を持って、実際に道を通ります。境目の3と、今回の範囲で最も大きい8でも、帰りの荷を確かめよう。',
    [['input','持っていく荷',{two:'2つ',three:'3つ',eight:'8つ'}]],({input})=>walk({two:2,three:3,eight:8}[input]),
    ['two','three','eight'].map(input=>({input}))),
  measurement('3つ未満の道で、帰りの荷が4になる最初の数を探します。候補を二つ調べて止めた場合と、当てはまるまで最後まで調べた場合を比べます。帰りに6を超える条件も同じように調べよう。',
    [['limit','調べる範囲',{first:'最初の二つまで',all:'条件に合うものが見つかるか、最後まで'}],
      ['result','帰りの荷',{four:'4になる',big:'6を超える'}]],({limit,result})=>{
      const possible=inputs.filter(rules.low.guard);
      const checked=limit==='first'?possible.slice(0,2):possible;
      const match=checked.find(n=>conditions[result](rules.low.run(n)));
      const summary=match!==undefined?'最初の数'+match+'で決まりに合う':checked.length===possible.length?'この範囲には当てはまる数がない':'まだ判断できない';
      return [['調べた数',checked.join('、')],['結論',summary]];
    },[{limit:'first',result:'four'},{limit:'all',result:'four'},{limit:'all',result:'big'}]),
]);

export const workshopStorageAndPaths={
  'workshop-rules-and-storage':storage,
  'workshop-four-views-of-rules':wheel,
  'workshop-preserved-receipts':cargo,
  'workshop-possible-path-conditions':pathWork,
};
