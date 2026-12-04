import {unicodeSearchDocs,unicodeSearchQueries,unicodeSearchRun} from './unicode-title-search.js';

export const archiveTextCards=[
 'それぞれの題名の前後から空白を取る',
 '「・」でつないで1行にする',
 '「｜」のところで題名を分ける',
 '「・」のところで題名を分ける',
];
export const archiveMatchCards=[
 '文字の組み立て方を変えずに探す',
 '文字とアクセントの組み立て方をそろえて探す（NFC）',
 '文字とアクセントの組み立て方をそろえ、全部小文字にして探す',
 'アクセントをすべて取り除いて探す',
];

export function runArchiveTextTrial(kind,selection){
 if(kind==='match'){
  const [choice]=selection;
  if(selection.length!==1)return {ok:false,lines:['比較に使う方法を一つ選びます。']};
  const mode=['raw','nfc','lower'][choice];
  const strip=text=>text.normalize('NFD').replace(/\p{Mark}/gu,'');
  const match=mode?unicodeSearchRun('decomposed',mode):unicodeSearchDocs.filter(doc=>strip(doc.name)===strip(unicodeSearchQueries.decomposed.text)).map(doc=>doc.id);
  return {
   ok:match.length===1&&match[0]==='lower',
   lines:unicodeSearchDocs.map(doc=>`「${doc.name}」は${match.includes(doc.id)?'見つかりました':'見つかりませんでした'}。`),
  };
 }
 let value='  森 ｜ 港  ';
 const lines=[`もとの目録には「${value}」と書いてあります。`];
 for(const card of selection){
  const expectsList=card===0||card===1;
  if(expectsList!==Array.isArray(value)){
   lines.push(expectsList?'先に題名を分けてください。まだ1行につながっています。':'題名はすでに分かれています。この札は1行の目録を分けるときに使います。');
   return {ok:false,lines};
  }
  if(card===0)value=value.map(item=>item.trim());
  else if(card===1)value=value.join('・');
  else value=value.split(card===2?'｜':'・');
  lines.push(Array.isArray(value)?`題名は ${value.map(part=>`「${part}」`).join(' と ')} です。`:`題名をつなぐと「${value}」になりました。`);
 }
 return {ok:value==='森・港',lines};
}
