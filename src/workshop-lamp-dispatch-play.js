import {overloadResult,visitorCases} from './overload-dispatch.js';
import {changingConditions,measurement} from './workshop-measurements.js';

const kind={base:'普通の灯り',fire:'月の灯り'};
const visitor={baseFire:'普通の灯りと書いた札',fireFire:'月の灯りと書いた札'};
const description=measurement('月の灯りを点検台に置きました。帳面に載せる札を取り替えて、台に残った灯りと札に書いたことを比べよう。',
 [['visitor','点検台に掛ける札',visitor]],
 ({visitor})=>[['札の書き方',kind[visitorCases[visitor].declared]],['台に残った灯り',kind[visitorCases[visitor].actual]]],
 [{visitor:'baseFire'},{visitor:'fireFire'}]);
const procedure=measurement('取り替えたのは札だけ。点検係は「普通」と「月」の点検帳から、札に合う方を開きます。灯りが同じでも、どの点検に進むか試そう。',
 [['visitor','点検台に掛ける札',visitor]],
 ({visitor})=>{
  const result=overloadResult('fire',visitor);
  return [['見た札',kind[visitorCases[visitor].declared]],['開いた点検帳',kind[result.parameter]+'の帳面']];
 },[{visitor:'baseFire'},{visitor:'fireFire'}]);
const sound=measurement('今度はどちらにも「普通の灯り」の札を掛けます。台に置く灯りだけ取り替え、合図を鳴らすと何が聞こえるか比べよう。',
 [['lamp','台へ置く灯り',{base:'普通の灯り',fire:'月の灯り'}]],
 ({lamp})=>{
  const result=overloadResult(lamp,lamp==='base'?'baseBase':'baseFire');
  return [['札を見て開いた点検帳',kind[result.parameter]+'の帳面'],['鳴った合図',kind[result.implementation]+'の音']];
 },[{lamp:'base'},{lamp:'fire'}]);

const quantities={
 two:['普通の桁の２を渡す', ['small'],[['small'],['large']]],
 wide:['大きな桁の２を渡す',['large'],[['small'],['large']]],
 only:['普通の桁の２を、大きな桁だけの道具へ渡す',['small'],[['large']]],
 pair:['普通の桁の２を二つ渡す',['small','small'],[['large','small'],['small','large']]],
};
function chooseSlot(amounts, slots){
 const possible=slots.map(items=>items.map((item,i)=>item===amounts[i]?0:item==='large'?1:Infinity)).filter(costs=>costs.every(Number.isFinite));
 return possible.filter(costs=>!possible.some(other=>other.every((cost,i)=>cost<=costs[i])&&other.some((cost,i)=>cost<costs[i])));
}
const counts=measurement('普通の桁の数は大きな桁に写せます。写さず受け取れる道具が優先されます。数を一つずつ入れ、どこに写す手間がかかるか試そう。',
 [['case','渡す数と道具',Object.fromEntries(Object.entries(quantities).map(([key,[label]])=>[key,label]))]],
 ({case:sample})=>{
  const [,amounts,slots]=quantities[sample],matches=chooseSlot(amounts,slots);
  return [['使える道具',matches.length>1?'一つに決められない':matches[0].includes(1)?'大きな桁に写して受け取る道具':amounts[0]==='small'?'普通の桁をそのまま受け取る道具':'大きな桁をそのまま受け取る道具']];
 },Object.keys(quantities).map(sample=>({case:sample})));
const tasks={
 copyNumber:'数を書いた札をそのまま返す道具',
 copyText:'言葉を書いた札をそのまま返す道具',
 light:'普通の札で月の灯りを受け取る道具',
 inspect:'月の灯りの札を見て点検帳を選ぶ道具',
 measure:'普通の桁の数を大きな桁に写す道具',
};
function repeatMark(mark){
 return [['返った札',(typeof mark==='number'?'数 ':'言葉 ')+mark]];
}
const recap=measurement('最後に、どの道具が札を読み、どの道具が実物を使い、どの道具が数の書き方を変えるか、点検台で仕事を一つずつ確かめよう。',
 [['task','点検台で試す仕事',tasks]],
 ({task})=>{
  if(task==='copyNumber')return repeatMark(2);
  if(task==='copyText')return repeatMark('月');
  if(task==='light')return [['受け取った灯り',kind[visitorCases.baseFire.actual]]];
  if(task==='inspect')return [['開いた点検帳',kind[overloadResult('fire','fireFire').parameter]+'の帳面']];
  return [['写した数',String(BigInt(2))],['大きな桁の道具で受け取れるか','受け取れる']];
 },Object.keys(tasks).map(task=>({task})));

export const workshopLampDispatchPlay={
 'workshop-lamp-dispatch':changingConditions([description,procedure,sound,counts,recap]),
};
