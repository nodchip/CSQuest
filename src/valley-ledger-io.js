import {ledgerReplay} from './persistent-ledger.js';
import {apiReplay} from './api-ledger.js';

const fileCards=[
 ['restart','帳場を終了して起動し直す'],
 ['load','開き直した受付で、保存した帳面を読む'],
 ['add','作業中の数を１増やす'],
 ['save','作業中の数を保存用の帳面に書く'],
 ['load','最初に開いた受付で、保存した帳面を読む'],
];
const apiCards=[
 ['GET','blue',0,'窓口に青い薬草の数を尋ねる'],
 ['PUT','red',3,'窓口で赤い薬草を３個にする'],
 ['GET','red',0,'書き直したあと、窓口に赤い薬草の数を尋ねる'],
 ['PUT','blue',3,'窓口で青い薬草を３個にする'],
 ['GET','red',0,'書き直す前に、窓口に赤い薬草の数を尋ねる'],
];

export const valleyFileChoices=fileCards.map(([,label])=>label);
export const valleyApiChoices=apiCards.map(([, , ,label])=>label);

export function runValleyLedgerTrial(kind,selection){
 if(kind==='file'){
  const history=selection.map(index=>fileCards[index][0]);
  const outcome=ledgerReplay('unsaved',history);
  return {
   ok:outcome.loadedAfterRestart&&outcome.memory===2&&outcome.file===2,
   lines:[...outcome.trace,`最終状態。作業中：${outcome.memory}、ファイル：${outcome.file}。`],
  };
 }
 const history=selection.map(index=>{
  const [method,target,value]=apiCards[index];
  return {method,target,value,auth:true};
 });
 const outcome=apiReplay(history);
 return {
  ok:outcome.updateStage===3&&outcome.values.red===3&&outcome.values.blue===4,
  lines:outcome.trace.map(({request,status,body})=>`${request.target==='red'?'赤':'青'}を${request.method==='GET'?'読む':'書き換える'} → ${status}。 ${body}`),
 };
}
