import { changingConditions, measurement } from './workshop-measurements.js';
import { seatOutcome } from './workshop-se-validation-models.js';

function service(path, caseName, sent) {
 const free=caseName==='space'?1:0;
 const deliver=(request)=>{
  sent.push(request);
  return seatOutcome(free,1);
 };
 return path==='direct'?seatOutcome(free,1):deliver('北便の札');
}
const alternatives = measurement('空席を案内する机には、係が直接控えを読む台と、伝令に一度頼んで返事をもらう台があります。同じ札を渡して返事を比べよう。',
 [['path','控えの調べ方',{direct:'窓口で控えを読む',runner:'伝令に控えを頼む'}],
  ['caseName','旅人の申込',{space:'空きが一席ある便',busy:'一席も空いていない便'}]],
 ({path,caseName})=>{
  const calls=[],outcome=service(path,caseName,calls);
  return [['旅人への返事',outcome.reason],['残席',outcome.free+'席'],['伝令へ渡した札',calls.join('、')||'なし']];
 },[{path:'direct',caseName:'space'},{path:'runner',caseName:'space'},
  {path:'direct',caseName:'busy'},{path:'runner',caseName:'busy'}]);

function borrowed({reply,retry}) {
 const log=[];
 const send=(request)=>{
  log.push(request);
  return reply==='stop'?undefined:seatOutcome(1,1);
 };
 let finished;
 for(let request=0;request<(retry==='again'?2:1);request++){
  if(log.length)continue;
  finished=send('北便の一席');
 }
 return [['伝令へ渡った札',log.join('、')],['伝令へ渡した回数',log.length+'回'],
  ['旅人への返事',finished?.reason??'返事を確認中。帳面で照会する']];
}
const collaborators = measurement('伝令へ頼んだことを控える係と、返事を返さない代役を用意しました。同じ札が二度届いた時に、成功した伝令へ重ねて頼むかと、返事が止まった時の扱いを調べよう。',
 [['reply','伝令の代わり',{ok:'成功の返事を返し、頼まれた札を控える',stop:'返事を返さず、頼まれた札だけを控える'}],
  ['retry','窓口へ札が届く回数',{once:'一度だけ届く',again:'同じ札が二度届く'}]],
 borrowed,[{reply:'ok',retry:'once'},{reply:'ok',retry:'again'},{reply:'stop',retry:'once'},{reply:'stop',retry:'again'}]);

const tests={
 equal:['希望2席、空き2席',2,2],over:['希望3席、空き2席',2,3],
 zero:['希望0席、空き2席',2,0],busy:['希望1席、空き0席',0,1],
};
const selectedCases=Object.fromEntries(Object.entries(tests).map(([key,[label]])=>[key,label]));
const choice = measurement('窓口には席の数に応じて返事が出ます。札を渡した旅人が知る結果と、点検係が見られる道具の途中の仕事を、同じ二枚で比べよう。',
 [['test','渡す札',selectedCases],['view','控えを見る人',{guest:'旅人。窓口の外から確認する',inside:'点検係。道具が通った仕事も確認する'}]],
 ({test,view})=>{
  const [,free,request]=tests[test];
  const outcome=seatOutcome(free,request);
  return [['返した印と残席',outcome.reason+'。残り'+outcome.free+'席'],
   ['道具の中で通った仕事',view==='inside'?outcome.path:'窓口の外からは見えない']];
 },[{test:'equal',view:'guest'},{test:'over',view:'guest'},{test:'zero',view:'guest'},
  {test:'equal',view:'inside'},{test:'busy',view:'inside'},{test:'zero',view:'inside'}]);

const coverage = measurement('何枚かの札をまとめて渡し、同じ仕事だけを繰り返していないか調べます。正しい返事が出た件数と、通った仕事の種類を別に数えよう。',
 [['set','窓口へ渡す札',{pass:'席が取れる札だけ二枚',boundary:'ちょうど取れる札、残席を超える札、人数が0の札'}]],
 ({set})=>{
  const suite=set==='pass'?['equal','equal']:['equal','over','zero'];
  const outcomes=suite.map(test=>{
   const [,free,request]=tests[test];
   return seatOutcome(free,request);
  });
  return [['渡した札の数',outcomes.length+'枚'],['通った仕事の種類',new Set(outcomes.map(result=>result.path)).size+'種類'],
   ['中で通った仕事',[...new Set(outcomes.map(result=>result.path))].join('、')]];
 },[{set:'pass'},{set:'boundary'}]);

const tools={
 traces:['道具を動かして通った仕事に印を付ける','帳面の上で、通った仕事と空欄が見分けられる'],
 inspect:['動かす前に、札の数の書き方と手順を読み直す','数を入れる欄と名前を入れる欄が分かれているか読める'],
 generate:['約束した範囲から、違う枚数の札を作る','同じ範囲の札で、窓口の返事を繰り返し確認できる'],
};
const kit = measurement('窓口を調べる道具を三つ借りました。通った仕事の記録、動かす前の確認、いろいろな数の札を渡す試しで、何が分かるか比べましょう。',
 [['tool','工房で開く道具の控え',Object.fromEntries(Object.entries(tools).map(([key,[label]])=>[key,label]))]],
 ({tool})=>[['この道具でできること',tools[tool][1]]],Object.keys(tools).map(tool=>({tool})));
const data = measurement('空きが二席の窓口へ、決まった範囲の札を一枚ずつ渡します。一席と二席が来る束と、空欄を調べるため0から3までを使う束で、何回断ったか見よう。',
 [['range','札に書く数の範囲',{regular:'1から2まで',bounds:'0から3まで'}]],
 ({range})=>{
  const selected=range==='regular'?[1,2]:[0,1,2,3];
  const results=selected.map(count=>seatOutcome(2,count));
  return [['試した札の数',selected.join('、')],
   ['通らなかった札',selected.filter((_,i)=>results[i].path!=='申込の確定').join('、')||'ない'],
   ['引き継ぐ控え',results.map(({free})=>free+'席').join('、')+'の順で残席を確認']];
 },[{range:'regular'},{range:'bounds'}]);

export const seValidationTools={
 'workshop-test-two-implementations-of-a-public-interface-with-injected-collaborators':changingConditions([alternatives,collaborators]),
 'workshop-compare-opaque-box-and-transparent-box-tests-for-a-ticket-check':changingConditions([choice,coverage]),
 'workshop-choose-validation-tools-for-branch-evidence-static-checks-and-safe-input-generation':changingConditions([kit,data]),
};
