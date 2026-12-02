import {changingConditions,measurement} from './workshop-measurements.js';
import {workshopCanvasPicture as picture} from './workshop-observation-charts-experiments.js';

const model=['tool','数える道具',{strip:'帯に丸を並べる',stamp:'印を押す手順を重ねる',dial:'数え輪を回す'}];
function addMarks(base,added,tool){
  if(tool==='strip'){
    const strip=Array(base).fill('○');
    for(let i=0;i<added;i++)strip.push('○');
    return strip.length;
  }
  if(tool==='stamp'){
    const stamp=paper=>paper+'○';
    const repeat=count=>paper=>Array.from({length:count}).reduce(stamp,paper);
    return repeat(added)(repeat(base)('')).length;
  }
  let dial=base;
  for(let i=0;i<added;i++)dial++;
  return dial;
}
const count=measurement('二つの荷の数を合わせます。帯に丸を並べる道具、紙に印を押す道具、数え輪の三つで同じ荷を数えよう。荷を替えた場合も試してね。',
  [model,['extra','後で届いた荷',{3:'三個',4:'四個'}]],
  ({tool,extra})=>[['合わせた数',addMarks(2,Number(extra),tool)+'個']],
  [{tool:'strip',extra:3},{tool:'stamp',extra:3},{tool:'dial',extra:3},{tool:'dial',extra:4}],
  ({tool,extra})=>picture('選んだ道具が示す荷の数',ctx=>{
    const total=addMarks(2,Number(extra),tool);
    ctx.fillStyle='#274337';ctx.fillText(model[2][tool],27,38);
    for(let i=0;i<total;i++){
      const x=27+i*49;
      ctx.fillStyle=tool==='stamp'?'#cf947e':tool==='strip'?'#a7c7b2':'#d4ad77';
      ctx.fillRect(x,61,37,39);
      ctx.fillStyle='#274337';ctx.fillText(tool==='dial'?String(i+1):'丸',x+10,85);
    }
  }));

const slips={join:['増','増','増'],pause:['増','休','増']};
const convert=measurement('印を押す手順を紙に残します。「増」は輪を一つ進め、「休」はそのまま。書き写すときに「休」の札を「増」に取り違えた場合も、元の手順と結果を比べよう。',
  [['slip','元の手順',{join:'増・増・増',pause:'増・休・増'}],
    ['copy','写し方',{exact:'札どおりに写す',mix:'休の札も増と写す'}]],
  ({slip,copy})=>{
    const source=slips[slip];
    const paper=source.reduce((marks,stamp)=>stamp==='増'?marks+'○':marks,'');
    const turns=source.map(stamp=>stamp==='増'||copy==='mix'?1:0);
    const dial=turns.reduce((sum,turn)=>sum+turn,0);
    return [['押した印',paper.length+'個'],['写した輪の動き',turns.map(turn=>turn?'進む':'休む').join(' → ')],
      ['輪が示した数',dial+'個'],['二つの結果',dial===paper.length?'合った':'食い違った']];
  },
  [{slip:'join',copy:'exact'},{slip:'pause',copy:'exact'},{slip:'pause',copy:'mix'}]);

const stories={finish:[1,2,null],repeat:[1,2,1],slow:[1,2,3,null]};
function followInstructions(steps,limit){
  let next=0;
  const visited=[];
  while(visited.length<limit){
    if(visited.includes(next))return [visited,'同じ札に戻り、先も繰り返す'];
    visited.push(next);
    next=steps[next];
    if(next===null)return [visited,'止まった'];
  }
  return [visited,'ここまででは分からない'];
}
const stop=measurement('行き先の番号が書かれた札を順にたどります。終わりの札に着くと止まります。同じ札に戻った場合と、見る枚数を減らして途中で観察を打ち切った場合を比べよう。',
  [['trail','たどる札',{finish:'三枚で終わる',repeat:'三枚目から二枚目に戻る',slow:'四枚目に終わりがある'}],
    ['limit','観察できる枚数',{2:'二枚まで',6:'六枚まで'}]],
  ({trail,limit})=>{
    const [visited,result]=followInstructions(stories[trail],Number(limit));
    return [['たどった札',visited.map(index=>index+1).join(' → ')],['観察結果',result]];
  },
  [{trail:'finish',limit:6},{trail:'repeat',limit:6},{trail:'slow',limit:2},{trail:'slow',limit:6}]);

const patterns={br:'青赤',rb:'赤青'};
const rule=['rule','読み取り機へ渡す札',{flip:'色を入れ替える札',copy:'同じ色を残す札',wait:'赤の前で足を止める札'}];
const strip=['strip','一緒に渡す帯',patterns];
const rules={
  flip:{青:['赤',1],赤:['青',1],端:['端',0]},
  copy:{青:['青',1],赤:['赤',1],端:['端',0]},
  wait:{青:['青',1],赤:['赤',0],端:['端',0]},
};
function readTape(marks,ruleName,limit){
  const tape=[...marks,'端'];
  const path=[];
  let cursor=0,result='まだ途中';
  for(let i=0;i<limit;i++){
    const mark=tape[cursor];
    const [write,move]=rules[ruleName][mark];
    path.push((cursor+1)+'番 '+mark+'→'+write);
    if(mark==='端'){result='帯の端で停止';break;}
    tape[cursor]=write;
    if(move===0){result='同じ印の前で繰り返す';break;}
    cursor+=move;
  }
  return {tape:tape.slice(0,-1),cursor,path,result};
}
const firstMove=measurement('帯を先頭から一手だけ読みます。同じ帯でも、どの札を渡すかで最初に書く色が変わります。帯を変えたときも、一手進めてね。',
  [rule,strip],
  row=>{
    const {tape,cursor,path}=readTape(patterns[row.strip],row.rule,1);
    return [['最初の一手',path[0]],['一手後の帯',tape.join('')],['次に読む場所',(cursor+1)+'番']];
  },
  [{rule:'flip',strip:'br'},{rule:'copy',strip:'br'},{rule:'flip',strip:'rb'}],
  row=>picture('読み取り機が一手進めた帯',ctx=>{
    const {tape,cursor}=readTape(patterns[row.strip],row.rule,1);
    ctx.fillStyle='#274337';ctx.fillText('一手後の帯',28,36);
    for(const [index,mark] of tape.entries()){
      const x=30+index*80;
      ctx.fillStyle=mark==='青'?'#9fbfcd':'#d18e76';ctx.fillRect(x,58,64,45);
      ctx.fillStyle='#274337';ctx.fillText(mark,x+19,83);
      if(index===cursor)ctx.fillText('次に読む',x,124);
    }
  }));

function moveTwoMarks(edge){
  const strips=[['青','赤'],['赤','青']];
  const heads=edge==='edge'?[1,0]:[0,0];
  const combined=strips.flatMap((tape,index)=>[...tape.map((mark,i)=>({mark,head:heads[index]===i})),{divider:true}]);
  const scanned=combined.length;
  const cursors=combined.filter(cell=>cell.head);
  let shifted=0;
  for(const cell of cursors){
    cell.mark=cell.mark==='青'?'赤':'青';
    cell.head=false;
    const next=combined.indexOf(cell)+1;
    if(combined[next].divider){
      shifted+=combined.length-next;
      combined.splice(next,0,{mark:'空'});
    }
    combined[next].head=true;
  }
  const parts=[[]];
  for(const cell of combined.slice(0,-1)){
    if(cell.divider)parts.push([]);
    else parts.at(-1).push(cell);
  }
  return {parts,scanned,shifted};
}
const twoStrips=measurement('二本の帯で、目印の位置の色を入れ替え、右へ一つ進みます。一本でまねるときは、仕切りと二つの目印を置いて帯を読みます。一方が仕切りに着き、空欄を足す場合も試そう。',
  [['edge','一方の目印',{inside:'帯の先頭',edge:'帯の最後'}]],
  ({edge})=>{
    const {parts,scanned,shifted}=moveTwoMarks(edge);
    return [['一手後の二本の帯',parts.map(tape=>tape.map(cell=>cell.head?'［'+cell.mark+'］':cell.mark).join('')).join(' ｜ ')],
      ['次に読む場所',parts.map(tape=>tape.findIndex(cell=>cell.head)+1+'番').join(' ｜ ')],
      ['二本の帯で見に行く印','2か所'],['一本の帯を端まで見た場所',scanned+'か所'],['空欄を足すために後ろへずらした場所',shifted+'か所']];
  },
  [{edge:'inside'},{edge:'edge'}]);

const totalMove=measurement('今度は帯の端まで進めます。三種類の札を順に渡し、一台の読み取り機で帯がどう変わるか、どこで動きが終わるか見よう。',
  [rule,strip],
  row=>{
    const {tape,path,result}=readTape(patterns[row.strip],row.rule,4);
    return [['たどった手順',path.join(' ／ ')],['最後に見た帯',tape.join('')],['動き',result]];
  },
  [{rule:'flip',strip:'br'},{rule:'copy',strip:'br'},{rule:'wait',strip:'br'}]);

export const workshopCountersAndInstructionsExperiments={
  'workshop-compare-the-same-calculation-on-different-models':changingConditions([count,convert,stop]),
  'workshop-put-the-instructions-on-the-reading-bench':changingConditions([firstMove,twoStrips,totalMove]),
};
