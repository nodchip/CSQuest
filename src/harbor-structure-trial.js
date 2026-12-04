export const harborStructureChoices=[
 '最後に入れた札から取り出す箱',
 '番号から荷物を見つける早見表',
 '置いた位置の順に調べる札の並び',
 '同じ番号は一度だけ載せる帳面',
 '先に入れた札から取り出す列',
];

export function runHarborStructureTrial(selection){
 const [pending,records,processed]=selection;
 if(selection.length!==3)return {ok:false,lines:['到着札を取り出す、番号で荷物を探す、受け付けた番号を記録する。この順に道具を選びましょう。']};
 if(![0,4].includes(pending)||![1,2].includes(records)||![2,3].includes(processed)){
  return {ok:false,lines:['選んだ道具を仕事の順に見直しましょう。到着札を取り出し、番号で荷物を見つけ、受け付けた番号を記録します。']};
 }
 const tickets=['A','B','A','C'];
 if(pending===0)tickets.reverse();
 const rows=[['B','薬草'],['C','手紙'],['A','灯り']];
 const directory=new Map(rows),seen=new Set(),delivered=[],lines=[];
 let visits=0;
 for(const id of tickets){
  if(processed===3&&seen.has(id)){
   lines.push(`${id}はすでに受け付けたので、2回目の札は飛ばしました。`);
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
