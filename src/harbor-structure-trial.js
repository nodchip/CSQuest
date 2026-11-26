export const harborStructureChoices=[
 'スタック（後から入れた札を先に取り出す）',
 '辞書（番号を鍵に荷物の情報を調べる）',
 '列（位置の順に札を調べる）',
 '集合（番号の有無を調べ、同じ番号は一つだけ登録する）',
 '待ち行列（先に入れた札を先に取り出す）',
];

export function runHarborStructureTrial(selection){
 const [pending,records,processed]=selection;
 if(selection.length!==3)return {ok:false,lines:['３つの仕事に使う道具を、仕事の順に選びます。']};
 if(![0,4].includes(pending)||![1,2].includes(records)||![2,3].includes(processed)){
  return {ok:false,lines:['到着札の取り出し、荷物の検索、処理済み番号の記録に使える道具を確かめましょう。']};
 }
 const tickets=['A','B','A','C'];
 if(pending===0)tickets.reverse();
 const rows=[['B','薬草'],['C','手紙'],['A','灯り']];
 const directory=new Map(rows),seen=new Set(),delivered=[],lines=[];
 let visits=0;
 for(const id of tickets){
  if(processed===3&&seen.has(id)){
   lines.push(`${id} は処理済みなので飛ばしました。`);
   continue;
  }
  const index=records===1?-1:rows.findIndex(([key])=>key===id);
  const cargo=index<0?directory.get(id):rows[index][1];
  visits+=index<0?1:index+1;
  lines.push(`${id} の荷物（${cargo}）を受け付けました。`);
  if(processed===3)seen.add(id);
  delivered.push(id);
 }
 lines.push(`受付順：${delivered.join(' → ')}。荷物を探す操作：${visits}回。`);
 return {ok:pending===4&&records===1&&processed===3,lines};
}
