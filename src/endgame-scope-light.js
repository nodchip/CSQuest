import {scopeResult} from './scope-resolution.js';
export const scopeLightScenes={lexical:[{rule:'lexical',call:'direct'},{rule:'lexical',call:'room'}],dynamic:[{rule:'dynamic',call:'direct'},{rule:'dynamic',call:'room'}],compare:[{rule:'lexical',call:'room'},{rule:'dynamic',call:'room'}]};
export const scopeLightProgram=`let light = 1;
function adjust() {
  light += 1;
}
{
  let light = 4;
  const spare = 9;
  adjust();
  console.log(light); // A
}
console.log(light); // B
console.log(spare); // C`;
export const scopeLightProgramQuestions=[
 {line:'A',options:['4','5','2'],answer:'4',
  feedback:{'5':'4を5にするには内側の light を足す必要があります。adjust が書かれた場所は外側なので、この呼び出しで増えるのは外側の light です。','2':'2は adjust が変えた外側の light の値です。行Aは { } の中にあり、そこで宣言した内側の light を読みます。'},
  explanation:'A は内側の light を読みます。adjust が変えたのは外側の light なので、内側は4のままです。'},
 {line:'B',options:['1','4','2'],answer:'2',
  feedback:{'1':'1は呼び出す前の値です。adjust は外側の light を一つ増やすので、その後に読む行Bでは1から変わります。','4':'4は { } の内側だけで使う light の値です。行Bはその外なので、内側に置いた札には届きません。'},
  explanation:'B は外側の light を読みます。adjust は定義場所から名前を探し、外側の light を1から2に変えました。読み取りを頼んだ仕事が、外に残した札にも書き込んだことを確かめましょう。'},
 {line:'C',options:['9','undefined','reference-error'],answer:'reference-error',
  feedback:{'9':'9が書かれた spare は { } の中だけから使えます。行Cに来たときには、その名前を探す範囲の外です。',undefined:'値が未設定の札を読んだ場合と違い、行Cの場所では spare という名前そのものが見つかりません。JavaScript はここでエラーを知らせます。'},
  explanation:'C は spare の札を置いた { } の外です。そこから札を読もうとすると、見つからないことを示す ReferenceError が出ます。'}
];

export function scopeLightDecisionReason(item,question,action){
 if(question){
  const selected=action.slice('output:'.length);
  return selected===question.answer?question.explanation:question.feedback[selected];
 }
 if(!item)return action==='answer:dynamic'
  ?'作業部屋から頼んだときに、頼んだ部屋を探す規則なら光の箱2を読みます。手順を置いた工房を探す規則では箱1を読みます。'
  :'手順は工房に置いてあります。その部屋から探すと、作業部屋から声をかけた場合でも工房の光の箱1を読みます。';
 const place=item.call==='direct'?'工房':'作業部屋';
 const chosen=action==='box:workshop'?'工房':'作業部屋';
 if(item.rule==='lexical')return chosen==='工房'
  ?`${place}から声をかけても、手順は工房に置いてあります。手順がある工房から探すため、工房の箱1を読みます。`
  :`作業部屋にも同じ名前の箱があります。今回は手順を置いた工房を探す決まりなので、声をかけた場所だけで箱を選ぶと違う箱を読みます。`;
 return chosen===place
  ?`${place}から声をかけたので、その部屋から探します。同じ手順でも、呼び出す部屋を変えると読む箱が変わります。`
  :`今回は声をかけた部屋から探します。声をかけたのは${place}なので、${chosen}にある同じ名前の箱を選ぶと別の値になります。`;
}

export function replayScopeLight(kind,history){
 if(!Object.hasOwn(scopeLightScenes,kind)||!Array.isArray(history)||history.length>20)return null;
 const scenes=scopeLightScenes[kind],results=[];let scene=0,programStep=null,done=false;
 for(const action of history){
  if(typeof action!=='string'||done)return null;
  if(scene===scenes.length){
   if(programStep===null){
    if(kind!=='compare'||action!=='answer:dynamic')return null;
    programStep=0;
   }else{
    if(action!==`output:${scopeLightProgramQuestions[programStep].answer}`)return null;
    programStep++;
    done=programStep===scopeLightProgramQuestions.length;
   }
   continue;
  }
  const item=scenes[scene],answer=scopeResult(item.rule,item.call);if(action!==`box:${answer}`)return null;
  results.push({...item,answer,value:answer==='workshop'?1:2});scene++;if(scene===scenes.length&&kind!=='compare')done=true;
 }
 return {scene,results,programStep,done};
}
