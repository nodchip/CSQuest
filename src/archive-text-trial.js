import {unicodeSearchDocs,unicodeSearchQueries,unicodeSearchRun} from './unicode-title-search.js';

export const archiveTextCards=[
 '各項目の前後の空白を除く',
 '「・」でつなぎ、一つの文字列にする',
 '「｜」で分け、項目の列にする',
 '「・」で分け、項目の列にする',
];
export const archiveMatchCards=[
 '元の表し方のまま比較する',
 '両方を NFC で正規化してから比較する',
 '両方を小文字にし、NFC で正規化する',
 '両方のアクセントを取り除いて比較する',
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
   lines:unicodeSearchDocs.map(doc=>`「${doc.name}」：${match.includes(doc.id)?'一致':'不一致'}。`),
  };
 }
 let value='  森 ｜ 港  ';
 const lines=[`入力：「${value}」。`];
 for(const card of selection){
  const expectsList=card===0||card===1;
  if(expectsList!==Array.isArray(value)){
   lines.push(`「${archiveTextCards[card]}」は${expectsList?'項目の列':'一つの文字列'}に使う操作です。`);
   return {ok:false,lines};
  }
  if(card===0)value=value.map(item=>item.trim());
  else if(card===1)value=value.join('・');
  else value=value.split(card===2?'｜':'・');
  const formatted=Array.isArray(value)?`[${value.map(part=>`「${part}」`).join('、')}]`:`「${value}」`;
  lines.push(`${archiveTextCards[card]}。結果：${formatted}。`);
 }
 return {ok:value==='森・港',lines};
}
