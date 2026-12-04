import {scan,parseParentheses} from './workshop-token-rules.js';
import {prediction,shiftReduceTrace} from './workshop-parser-directions.js';
import {predictTrace} from './workshop-ll-table.js';
import {parserCases} from './predictive-parser.js';
import {changingConditions,measurement,playEvents} from './workshop-measurements.js';

const texts={one:'ifx=12',two:'if x=12',same:'x=12',short:'x=1',double:'x==12',stray:'x=12@',front:'@x=12'};
const marks={ifx:'火灯',if:'火',x:'灯','@':'＊','=':'＝','(':'（',')':'）',a:'★',S:'□','$':'巻物の終わり'};
const mark=value=>marks[value]??value;
const scrolls={
 one:'「火灯＝12」',two:'「火 灯＝12」',same:'「灯＝12」',short:'「灯＝1」',
 double:'「灯＝＝12」',stray:'「灯＝12＊」',front:'「＊灯＝12」',
};
const readPieces=tokens=>tokens.map(({kind,text})=>mark(text)+'（'+(kind==='予約語'?'特別な印':kind)+'）').join('／');
const works=tokens=>['名前:等号:数','予約語:名前:等号:数'].includes(tokens.map(({kind})=>kind).join(':'));
const spell=measurement('巻物に「火灯」と続けて書いたときと、「火 灯」と間を空けて書いたときでは、できる札が変わります。2枚の巻物を読み、どこで札が分かれるか見てみましょう。',
 [['text','読む巻物',{one:scrolls.one,two:scrolls.two}]],
 ({text})=>{
  const result=scan(texts[text]);
  return [['切り出した札',readPieces(result.tokens)],['切り出した枚数',result.tokens.length+'枚']];
 },[{text:'one'},{text:'two'}]);
const codes=measurement('巻物に書かれた「12」を、1枚の数の札にできるでしょうか。読み方を変えて試しましょう。「1」と書いた巻物も、同じ読み方で試します。',
 [['rule','数字の読み方',{single:'数字1文字につき1枚にする',whole:'続く数字を1枚にまとめる'}],
  ['text','読む巻物',{same:scrolls.same,short:scrolls.short}]],
 ({rule,text})=>{
  const result=scan(texts[text]);
  const counts=result.tokens.filter(token=>token.kind==='数').flatMap(({text})=>rule==='single'?[...text]:[text]);
  return [['数の札',counts.join('／')],['数の札の枚数',counts.length+'枚']];
 },[{rule:'single',text:'same'},{rule:'whole',text:'same'},{rule:'whole',text:'short'}]);
const layers=measurement('巻物の文字を札に分けます。そこで止める場合と、札の並びを調べ、合っていれば棚に数を書く場合を比べましょう。',
 [['task','どこまで行うか',{read:'文字から札を作るまで',write:'並びを調べて棚に書く'}],
  ['text','読む巻物',{same:scrolls.same,short:scrolls.short,double:scrolls.double}]],
 ({task,text})=>{
  const {tokens}=scan(texts[text]),valid=works(tokens);
  return [['読めた札',readPieces(tokens)],
   ['棚に書かれた数',task==='write'&&valid?tokens.at(-1).text:'まだ何も書かれていない']];
 },[{task:'read',text:'same'},{task:'write',text:'same'},{task:'write',text:'short'},{task:'write',text:'double'}]);
const handoff=measurement('4枚の巻物を読みましょう。等号が2つ続く巻物と、見慣れない印が混じる巻物は、文字を札に分けるところと、札の並びを調べるところのどちらで止まるでしょうか。',
 [['text','読む巻物',{same:scrolls.same,double:scrolls.double,stray:scrolls.stray,front:scrolls.front}]],
 ({text})=>{
  const {tokens,error}=scan(texts[text]);
  return [['読めた札',readPieces(tokens)||'なし'],
   ['途中で止まった所',error?'文字「'+mark(error)+'」を札にする所':works(tokens)?'最後まで読めた':'札を文として並べる所']];
 },[{text:'same'},{text:'double'},{text:'stray'},{text:'front'}]);
const nested=measurement('括弧を横に並べた巻物と、括弧の中にもう一組の括弧を入れた巻物があります。横に並べるだけの決まりと、中に重ねてもよい決まりで、どこまで読めるか比べましょう。',
 [['rule','括弧の読み方',{flat:'括弧を横に並べる',inside:'括弧の中にも入れられる'}],
  ['text','読む巻物',{sequence:'横に二組',nested:'一組を中に入れる',broken:'閉じる印が一枚足りない'}]],
 ({rule,text})=>{
  const input=parserCases[text].text;
  const accepts=rule==='flat'?/^(?:\(\))*$/.test(input):parseParentheses(text,input);
  return [['巻物の印',[...input].map(mark).join('')],['読み取り',accepts?'最後まで読めた':'閉じる場所が合わない']];
 },[{rule:'flat',text:'sequence'},{rule:'flat',text:'nested'},{rule:'inside',text:'nested'},{rule:'inside',text:'broken'}]);

const showParts=text=>text.split(' ').map(mark).join(' ');
const showOperation=operation=>operation
 .replace(/S → ([^ を]+(?: [^ を]+)*) を置く/,(_,rhs)=>'空けた所に '+showParts(rhs)+' を置く')
 .replace('S → ( S ) で還元し','（ □ ）を一組にまとめ')
 .replace('S → a で還元し','星を一組にまとめ')
 .replace('S は何も置かない で還元し','何も置かない組を加え')
 .replace('S は何も置かない','空けた所には何も置かない')
 .replace(/^[()a]/,token=>mark(token))
 .replace('を照合','と同じ印を一つ読む')
 .replace(/状態 (\d+) に移る/,'台の目印を $1 に合わせる')
 .replace('受理','最後まで読めた');
const predictionCard=measurement('第一の道具は、まだ何も置いていない所で、次の印を一つだけ見ます。開く印、星、閉じる印、巻物の終わりを見せ、空けた所へ何を置くか確かめよう。',
 [['peek','次に見せる印',{open:'開く印「（」',star:'星の印「★」',close:'閉じる印「）」',end:'巻物の終わり'}]],
 ({peek})=>{
  const symbol={open:'(',star:'a',close:')',end:'$'}[peek];
  const rules=prediction.S.get(symbol);
  return [['次に見えたもの',mark(symbol)],['空けた所に置くもの',rules?.[0]?.map(mark).join(' ')||'何も置かない']];
 },[{peek:'open'},{peek:'star'},{peek:'close'},{peek:'end'}]);
function followSteps(prompt,trace,kind){
 const top=kind==='top';
 return {
  prompt,controls:{step:'一手進める',restart:'巻物の始めに戻す'},
  start:()=>({at:0,trace:trace.rows,finished:false}),
  send(state,action){
   if(action==='restart')return {...state,at:0,finished:false,note:'巻物の最初に戻しました。'};
   const row=state.trace[state.at];
   const finished=state.at+1>=state.trace.length;
   return {...state,at:finished?state.at:state.at+1,finished,note:showOperation(row.at(-1))};
  },
  read(state){
   const row=state.trace[state.at];
   return [['今の札の山',showParts(row[top?0:1])],['次に見える印',mark(row.at(-2))],
    ['あと何手あるか',state.finished?0:state.trace.length-state.at]];
  },
  checks:{'巻物の最後まで一手ずつ進む':state=>state.finished},
 };
}
const steps=playEvents([
 followSteps('内側に印がない巻物を、外から枠を作る道具に通します。一手ずつ動かし、空けた所に何も置かないときは、巻物の印を読まずに進むことを確かめよう。',
  predictTrace(prediction,'S','()'),'top'),
 followSteps('もう一台は、巻物を読んで札を山へ積みます。星を括りに入れた巻物を一手ずつ読み、閉じる印を読んだところで、積んだ札をいくつまとめられるか確かめよう。',
  shiftReduceTrace('(a)'),'bottom'),
]);
const both=measurement('同じ約束を読ませると、どちらの道具でも同じ巻物を受け取れるでしょうか。空の巻物、二重の括り、閉じ忘れの巻物を入れて比べよう。',
 [['text','二台へ入れる巻物',{empty:'空の巻物',nested:'二重の括りに星',broken:'閉じる印が足りない'}]],
 ({text})=>{
  const input={empty:'',nested:'((a))',broken:'(a'}[text];
  const top=predictTrace(prediction,'S',input),bottom=shiftReduceTrace(input);
  return [['外から作る道具',top.ok?'最後まで読めた':'途中で止まった'],
   ['積んで作る道具',bottom.ok?'最後まで読めた':'途中で止まった'],['二台が動いた手数',top.rows.length+'と'+bottom.rows.length]];
 },[{text:'empty'},{text:'nested'},{text:'broken'}]);
const comparison=changingConditions([predictionCard,both]);
const parserPlans=[comparison,steps,steps,comparison];
const indices=[0,0,1,1];
const parsers={
 prompts:[predictionCard.prompt,...steps.prompts,both.prompt],
 start:stage=>parserPlans[stage].start(indices[stage]),
 controls:stage=>parserPlans[stage].controls(indices[stage]),
 apply:(state,action,stage)=>parserPlans[stage].apply(state,action,indices[stage]),
 view:(state,stage)=>parserPlans[stage].view(state,indices[stage]),
 complete:(stage,state)=>parserPlans[stage].complete(indices[stage],state),
 pending:(stage,state)=>parserPlans[stage].pending(indices[stage],state),
};
export const workshopScrollReadingPlay={
 'workshop-token-rules':changingConditions([spell,codes,layers,handoff,nested]),
 'workshop-parser-directions':parsers,
};
