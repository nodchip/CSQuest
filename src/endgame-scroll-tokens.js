import {createLexerTrial,lexerCases,lexerNext,lexerStep,lexerTypes} from './lexer-scroll.js';

export function scrollTokenReason(kind,progress,action){
 if(progress.done)return {
  joined:'ifx は英字が切れずに3文字続きます。まとまり全体は予約語の if と違うので、一つの名前として読みます。',
  separate:'if のあとに空白があるので、英字のまとまりはそこで終わります。if は予約語、空白の先の x は別の名前です。',
  compare:'続いた ifx は3文字全体で一つの名前です。if と x の間に空白がある巻物では、空白の前だけで予約語 if がそろいます。',
 }[kind];
 if(action==='answer:prefix')return '先頭の if だけで決めると、英字が続く ifx まで予約語として切ってしまいます。この規則では、続く英字を最後まで読んでから種類を調べます。';
 const mode=action.split(':')[0],trial=progress.trials[mode];
 const next=lexerNext(mode,trial.position);
 if(!trial.type)return `「${next.value}」を読むときは、文字数に加えて、このまとまりが何の印かも選びます。`;
 if(trial.length<next.value.length){
  const part=next.value.slice(0,trial.length);
  return `「${part}」で切ると、あとに続く「${next.value.slice(trial.length)}」が別の印になります。同じ種類の文字が続くので、「${next.value}」まで読みます。`;
 }
 if(trial.length>next.value.length){
  const nextCharacter=lexerCases[mode].text[next.end];
  if(nextCharacter===undefined)return `「${next.value}」で巻物が終わります。選んだ文字数には、その先の存在しない文字まで含まれています。`;
  const boundary=nextCharacter===' '?'空白':`「${nextCharacter}」`;
  return `「${next.value}」のすぐあとには${boundary}があります。それより先を含めると、別の印や空白まで一つにしてしまいます。`;
 }
 const role=lexerTypes[next.type].name;
 return `「${next.value}」を${lexerTypes[trial.type].name}に選びました。このまとまり全体は、この規則では${role}として読みます。`;
}

export function replayScrollTokens(kind,history){
 if(!['joined','separate','compare'].includes(kind)||!Array.isArray(history)||history.length>60)return null;
 let trials={joined:createLexerTrial(),separate:createLexerTrial()},done=false;
 for(const action of history){
  if(typeof action!=='string'||done)return null;
  if(action==='reset'){trials={joined:createLexerTrial(),separate:createLexerTrial()};continue;}
  if(kind==='compare'&&lexerNext('joined',trials.joined.position)===null&&lexerNext('separate',trials.separate.position)===null&&action==='answer:whole'){done=true;continue;}
  const m=/^(joined|separate):(length:[1-3]|type:(?:keyword|identifier|equal|number)|commit)$/.exec(action);if(!m||kind!=='compare'&&kind!==m[1])return null;
  const id=m[1],t=trials[id];if(lexerNext(id,t.position)===null)return null;
  if(m[2].startsWith('length:')){trials[id]={...t,length:Number(m[2].slice(7))};continue;}
  if(m[2].startsWith('type:')){const type=m[2].slice(5);if(!Object.hasOwn(lexerTypes,type))return null;trials[id]={...t,type};continue;}
  if(t.type===null)return null;const next=lexerStep(id,t,t.length,t.type);if(next.history.length!==t.history.length+1)return null;
  trials[id]={...next,length:1,type:null};if(kind!=='compare'&&lexerNext(id,next.position)===null)done=true;
 }
 return {trials,done};
}
export function advanceScrollTokens(kind,history,action){
 const p=replayScrollTokens(kind,history);if(!p||p.done)return null;
 if(action==='reset')return [];
 const m=/^(joined|separate):(length|type):/.exec(action);let next=[...history];
 if(m){const commit=`${m[1]}:commit`,prefix=`${m[1]}:${m[2]}:`,last=next.lastIndexOf(commit);next=next.filter((x,i)=>i<=last||!x.startsWith(prefix));}
 next.push(action);return replayScrollTokens(kind,next)?next:null;
}
