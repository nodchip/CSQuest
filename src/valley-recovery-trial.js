import {cleanupCases} from './exception-cleanup.js';

export const valleyRecoveryChoices=[
 '失敗を受け止めて知らせる',
 '読めなかったことを知らせずに終える',
 '成功・失敗のどちらでも鍵を返す',
 '成功したときだけ鍵を返す',
];

function readLedger(id,rules){
 const trace=['鍵を借りる','帳面を読む'];
 let locked=true;
 let status;
 try{
  if(id==='failure')throw new Error('数字を読み取れない');
  status='ok';
  trace.push('読んだ数を使う');
  if(!rules.always){
   locked=false;
   trace.push('成功後に鍵を返す');
  }
 }catch(error){
  status=rules.handle?'handled':'unreported';
  trace.push(rules.handle?`失敗を報告する（${error.message}）`:'読取結果を知らせずに終える');
 }finally{
  if(rules.always){
   locked=false;
   trace.push('後片付けで鍵を返す');
  }
 }
 return {id,status,locked,trace};
}

export function runValleyRecoveryTrial(choices){
 const rules={handle:choices.includes(0)&&!choices.includes(1),always:choices.includes(2)&&!choices.includes(3)};
 const cases=Object.keys(cleanupCases).map(id=>readLedger(id,rules));
 return {
  ok:cases.every(({id,locked,status})=>!locked&&status===(id==='normal'?'ok':'handled')),
  lines:cases.map(({id,locked,trace})=>`${cleanupCases[id]}：${trace.join(' → ')}。鍵は${locked?'借りたまま':'返却済み'}です。`),
 };
}
