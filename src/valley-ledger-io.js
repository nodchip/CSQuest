import {ledgerReplay} from './persistent-ledger.js';
import {apiReplay} from './api-ledger.js';

const fileCards=[
 ['restart','帳場を終了して起動し直す'],
 ['load','新しい実行でファイルを読み込む'],
 ['add','作業中の数を１増やす'],
 ['save','作業中の数をファイルへ書き込む'],
 ['load','最初の実行でファイルを読み込む'],
];
const apiCards=[
 ['GET','blue',0,'青の薬草を GET で読む'],
 ['PUT','red',3,'赤の薬草を PUT で３に設定する'],
 ['GET','red',0,'更新後に赤の薬草を GET で読む'],
 ['PUT','blue',3,'青の薬草を PUT で３に設定する'],
 ['GET','red',0,'更新前に赤の薬草を GET で読む'],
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
  lines:outcome.trace.map(({request,status,body})=>`${request.method} ${request.target==='red'?'赤':'青'} → ${status}。 ${body}`),
 };
}
