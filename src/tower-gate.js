// Small, deterministic stories about communication and trust. Histories are
// replayed when saved games are loaded, so fabricated progress is rejected.
export const towerGateQuests={
 'tower-forward':{region:'tower',title:'知らせの行き先を確かめよう',short:'行き先で中継する',goal:'三つの知らせを、行き先表に従って次の中継所へ送る',
  reason:'港行きのAとCは西、山の集落行きのBは東へ送りました。三通が届いた順と関係なく、行き先が同じなら同じ道へ送れます。'},
 'tower-packets':{region:'tower',title:'分かれた知らせをつなごう',short:'知らせの欠片をつなぐ',goal:'順番の札を確かめ、三つの欠片を元の順に並べる',
  reason:'欠片は2、3、1の順で届きました。番号には元の位置が書かれているので、1、2、3と並べ直すと宛先も時間も元どおり読めます。'},
 'tower-retry':{region:'tower',title:'返事のない知らせを届けよう',short:'返事を待ち、送り直す',goal:'二つの知らせについて受け取りの返事を確かめる',
  reason:'消えたのは一通目への返事でした。同じ番号で送り直すと受け手は前に受け取ったと分かり、届け先へ二重に渡さず返事だけを送れます。'},
 'gate-verify':{region:'gate',title:'送り主を確かめよう',short:'送り主を確かめる',goal:'預かった知らせに書かれた連絡先を使わず、信頼できる名簿から送り主に確認する',
  reason:'以前から持っていた名簿を使うと、知らせに書かれた連絡先に頼らず本人に確認できます。ユノが送っていないと分かったので、知らせは保留にしました。'},
 'gate-access':{region:'gate',title:'帳面を開く人を選ぼう',short:'帳面の権限を整える',goal:'それぞれの仕事に必要な権限だけを付ける',
  reason:'レンは読むだけで配達でき、ユノには訂正するための書き込みも必要です。帳面を使う役目がない旅人は開けないようにし、仕事に要る操作だけを許しました。'},
 'gate-integrity':{region:'gate',title:'書き変わった道しるべを探そう',short:'記録の違いを調べる',goal:'信頼できる控えと届いた記録を比べ、違う箇所を直す',
  reason:'二つの記録を同じ位置で比べると、灯りの色だけが赤に変わっていました。以前から持っていた控えの青に戻すと、元の道しるべと一致します。'},
};
export const towerGateIds=Object.keys(towerGateQuests);
export const towerIds=towerGateIds.filter(id=>towerGateQuests[id].region==='tower');
export const gateIds=towerGateIds.filter(id=>towerGateQuests[id].region==='gate');
export const valleyIds=['data-record','data-filter','data-join'];
export const towerGateOpen=completed=>valleyIds.every(id=>completed.includes(id));
export const towerGateConverged=completed=>towerGateIds.every(id=>completed.includes(id));

export const forwarding=[{id:'A',destination:'風の港町',next:'west'},{id:'B',destination:'山の集落',next:'east'},{id:'C',destination:'風の港町',next:'west'}];
export const pieces=[{id:'2',text:'明日の朝に'},{id:'3',text:'灯りを届けます'},{id:'1',text:'山の皆さんへ'}];
export const accessPeople=[{id:'ren',name:'伝令のレン',need:'知らせを読む',expected:1},{id:'yuno',name:'記録係のユノ',need:'記録を読んで書き直す',expected:2},{id:'guest',name:'通りかかった旅人',need:'この帳面を使う仕事はない',expected:0}];
export const permissions=['開けない','読む','読む・書く'];
export const originalWords=['東の橋','青い灯り','朝'];
export const receivedWords=['東の橋','赤い灯り','朝'];
const retrySteps=['send','wait','send','wait','send','wait'];
const retryFeedback=[
 'まだ一通目を送っていません。先に送らなければ、受け取ったという返事は来ません。',
 '送り直す前に、決めた時間は返事を待ちます。まだ届く途中かもしれません。',
 '待つ時間が過ぎても一通目の返事はありません。同じ番号で送り直すと、受け手にどの知らせか伝わります。',
 '同じ番号で送り直したので、次は受け取ったという返事を待ちます。',
 '一通目の返事は届きました。二通目はまだ送っていないので、待っていても返事は来ません。',
 '二通目を送った直後です。返事を受け取れば、二通とも届いたと確認できます。',
];

export function towerGateReplay(id,history){
 if(!towerGateIds.includes(id)||!Array.isArray(history)||history.length>60||history.some(x=>typeof x!=='string'))throw new RangeError('依頼の記録を読み込めません。');
 if(id==='tower-forward'){
  for(const [i,action] of history.entries()){
   const packet=forwarding[i];
   if(!packet)throw new RangeError('三通とも中継しました。');
   if(action!==`${packet.id}:${packet.next}`){
    const direction=packet.next==='east'?'東':'西';
    throw new RangeError(`知らせ${packet.id}は${packet.destination}行きです。行き先表では${direction}の中継所につながっています。`);
   }
  }
  return {done:history.length===forwarding.length,index:history.length};
 }
 if(id==='tower-packets'){
  const order=['1','2','3'];
  const wrong=history.findIndex((value,index)=>value!==order[index]);
  if(wrong>=0)throw new RangeError(order[wrong]?
   `${history[wrong]}番をここに入れると、先に来る${order[wrong]}番の文が抜けます。番号を元の順に並べます。`:'三つともつないでいます。');
  return {done:history.length===3,order:[...history]};
 }
 if(id==='tower-retry'){
  // First reply is lost; the receiver remembers the sequence number and
  // acknowledges a retry without delivering the same message twice.
  const wrong=history.findIndex((value,index)=>value!==retrySteps[index]);
  if(wrong>=0)throw new RangeError(retryFeedback[wrong]??'二通とも返事が届いています。');
  return {done:history.length===retrySteps.length,step:history.length};
 }
 if(id==='gate-verify'){
  const actions=['directory','call:trusted','confirmed'];
  if(history.some((x,i)=>x!==actions[i])||history.length>actions.length)throw new RangeError('知らせに書かれた連絡先では、その知らせとは別の情報で確かめられません。以前から持っている名簿でユノの連絡先を確認してください。');
  return {done:history.length===actions.length,step:history.length};
 }
 if(id==='gate-access'){
  const rights=Object.fromEntries(accessPeople.map(p=>[p.id,0]));let checked=false,done=false;
  for(const action of history){
   if(done)throw new RangeError('すでに達成しています。');
   if(action==='check'){checked=true;done=accessPeople.every(p=>rights[p.id]===p.expected);}
   else if(action.startsWith('cycle:')&&Object.hasOwn(rights,action.slice(6))){const key=action.slice(6);rights[key]=(rights[key]+1)%permissions.length;checked=false;}
   else throw new RangeError('権限を選び直してください。');
  }
  return {done,checked,rights};
 }
 let selected=null,done=false;
 for(const action of history){
  if(done)throw new RangeError('すでに達成しています。');
  if(/^spot:[0-2]$/.test(action)){selected=Number(action.slice(5));}
  else if(action==='restore'&&selected===1)done=true;
  else throw new RangeError(selected===null?'まず届いた記録を控えと比べ、文字が変わった箇所を選んでください。':
   `選んだ「${receivedWords[selected]}」は控えでも同じです。内容が変わった箇所を直してください。`);
 }
 return {done,selected};
}
export function validTowerGateDrafts(drafts){
 if(!drafts||typeof drafts!=='object'||Array.isArray(drafts))return false;
 try{return Object.entries(drafts).every(([id,history])=>{towerGateReplay(id,history);return true;});}catch{return false;}
}
