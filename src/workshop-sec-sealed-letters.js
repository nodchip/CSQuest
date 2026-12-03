import { changingConditions, measurement } from './workshop-measurements.js';

const carriers = {
 shared:['東と西に同じ鍵を渡す','東と西だけが同じ鍵で封を開ける'],
 receiver:['西が渡した、封じるための鍵を使う','西だけが持つ対の鍵で開ける'],
 registry:['西が渡した鍵の印を帳面と照らし合わせる','西の鍵の印と合っていることを確かめる'],
};
const keys = measurement('東から西へ、旅人の用件を書いた手紙を送ります。東と西が同じ鍵を使う方法と、西だけが開ける封にする方法で、どちらが何を持つか確かめよう。',
 [['way','選んだ封じ方',Object.fromEntries(Object.entries(carriers).map(([key,[label]])=>[key,label]))]],
 ({way})=>[['読める人と確認すること',carriers[way][1]]],Object.keys(carriers).map(way=>({way})));

const goals = {
 secrecy:['用件の中身を見せたくない','受け取る西だけが開ける封を使う'],
 sender:['本当に東の係が送ったと確かめたい','東の係の印を、前に確かめた控えと照らし合わせる'],
 minimum:['どこに送るかと、残る控えも減らしたい','手紙に書く用件と、封の外の宛先、残す期間を一つずつ決める'],
};
const properties = measurement('手紙が外から読めないことと、誰から届いたか分かることは違うよ。三つの心配に対して守れる範囲を確かめよう。',
 [['goal','東の係が相談したこと',Object.fromEntries(Object.entries(goals).map(([key,[label]])=>[key,label]))]],
 ({goal})=>[['係が先に用意すること',goals[goal][1]]],Object.keys(goals).map(goal=>({goal})));

const seals={
 cover:['中を読めないよう封じる','中身を隠す','送り手や書き換えの有無は、この準備だけでは確かめられない'],
 joined:['中を封じ、鍵を使って確認の印も付ける','中身を隠す','鍵で、届いた札と印が合うかを調べる'],
 fingerprint:['内容から控えの目印だけを作る','中身はそのまま見える','控えと同じ内容か照合できる。誰が付けたかは分からない'],
 shared:['共通の鍵で、本文に確認の印を付ける','中身はそのまま見える','同じ鍵を持つ相手の印と、内容が合うか確かめる'],
};
const signatures=measurement('西へ送る手紙を、中を読めなくする封にするか、内容を確かめる目印を付けるか決めます。四つの手紙で、見える内容と調べられることを調べよう。',
 [['seal','手紙の準備',Object.fromEntries(Object.entries(seals).map(([key,[label]])=>[key,label]))]],
 ({seal})=>[['通りで読む人にどう見えるか',seals[seal][1]],['西の係が確かめること',seals[seal][2]]],
 Object.keys(seals).map(seal=>({seal})));
function sealedPicture({letter}){
 return {
  caption:'この端末でも、架空の札を封じて確認できます。',
  render(document){
   const area=document.createElement('div');
   const button=document.createElement('button');
   button.type='button';
   button.textContent='試しの手紙の印をこの端末で確かめる';
   const status=document.createElement('p');
   status.setAttribute('role','status');
   button.onclick=async()=>{
    button.disabled=true;
    status.textContent='手紙の印を調べています。';
    try{
     const web=document.defaultView.crypto;
     const subtle=web.subtle;
     const key=await subtle.generateKey({name:'AES-GCM',length:128},false,['encrypt','decrypt']);
     const random=web.getRandomValues(new Uint8Array(12));
     const encoded=new TextEncoder().encode('Ferry sample');
     const algorithm={name:'AES-GCM',iv:random};
     const encrypted=new Uint8Array(await subtle.encrypt(algorithm,key,encoded));
     if(letter==='other')encrypted[encrypted.length-1]^=1;
     try{
      const read=new Uint8Array(await subtle.decrypt(algorithm,key,encrypted));
      status.textContent=read.length===encoded.length&&read.every((value,i)=>value===encoded[i])
       ?(letter==='repeat'?'印は合いました。受付済みの番号なので、この手紙は使いません。':'印が合い、封じる前の内容と一致しました。')
       :'開いた内容は、元の試しの札と一致しません。';
     }catch(error){
      if(error.name!=='OperationError'||letter!=='other')throw error;
      status.textContent='印を確かめられず、手紙は開かずに返しました。';
     }
    }catch{
     status.textContent='この端末で試しの封を確認できませんでした。';
    }finally{
     button.disabled=false;
    }
   };
   area.append(button,status);
   return area;
  },
 };
}
const opened = measurement('西の係が、合う印の手紙、印の違う手紙、前に受け取った手紙を見ます。印の照合と、今日初めて届いたかを分けて確かめよう。',
 [['letter','調べる試しの手紙',{first:'今日初めて届いた、印が合う手紙',other:'確認すると印が合わない手紙',repeat:'印は合うが、前に同じ番号で受け取った手紙'}]],
 ({letter})=>[['印の照合',letter==='other'?'通らない':'通る'],
  ['西の係が返すこと',letter==='first'?'初回なので開いて受け取る':letter==='other'?'手紙は受け付けない':'前に受け取った控えと同じなので使わない']],
 [{letter:'first'},{letter:'other'},{letter:'repeat'}],sealedPicture);

const tiles=['火','水','木','風'];
const shift=(word,count)=>[...word].map(mark=>tiles[((tiles.indexOf(mark)+count)%4+4)%4]).join('');
const twist=word=>[...word].reverse().join('');
const firstPuzzle=measurement('祭りでは火・水・木・風の四つの印を使います。一つ分ずらす決まりと、文字の場所だけを入れ替える決まりで、同じ札がどう変わるか試そう。',
 [['rule','使う遊びの決まり',{sub:'各印を一つ先の印にずらす',perm:'札の並びを後ろから読む'}],
  ['word','おもての札',{first:'火・火・木・風',second:'水・風・水・木'}]],
 ({rule,word})=>{
  const plain=word==='first'?'火火木風':'水風水木';
  const hidden=rule==='sub'?shift(plain,1):twist(plain);
  const sameInventory=[...plain].sort().join('')===[...hidden].sort().join('');
  return [['できた札',[...hidden].join('、')],['同じ数の同じ印が残ったか',sameInventory?'残った':'別の印へ移った']];
 },[{rule:'sub',word:'first'},{rule:'perm',word:'first'},{rule:'perm',word:'second'}]);

const swaps=measurement('札の中央二つだけを入れ替えましょう。次に端の二つを入れ替えます。並びに沿って印を数え直し、全部の札が元と同じだけあるか見よう。',
 [['pair','入れ替える位置',{center:'二番と三番',ends:'最初と最後'}]],
 ({pair})=>{
  const plain=[...'火水風火'];
  const arranged=[...plain];
  const [left,right]=pair==='center'?[1,2]:[0,3];
  [arranged[left],arranged[right]]=[arranged[right],arranged[left]];
  return [['入れ替えた札',arranged.join('、')],['火の札の枚数',arranged.filter(mark=>mark==='火').length+'枚']];
 },[{pair:'center'},{pair:'ends'}]);
const puzzle=measurement('文字遊びの札「水・水・風・火」が届きました。ずらす数を替え、同じ印の繰り返しが裏でも見つかるか調べよう。',
 [['trial','戻す手がかり',{one:'一つ前の印に戻す',two:'二つ前の印に戻す',perm:'並びを後ろから読む'}]],
 ({trial})=>{
  const hidden='水水風火';
  const decoded=trial==='perm'?twist(hidden):shift(hidden,trial==='one'?-1:-2);
  return [['戻った札',[...decoded].join('、')],
   ['同じ印が繰り返す場所',decoded[0]===decoded[1]?'最初の二つ':decoded[2]===decoded[3]?'最後の二つ':'地図の別の場所']];
 },[{trial:'one'},{trial:'two'},{trial:'perm'}]);

export const secSealedLetters={
 'workshop-choose-which-party-holds-the-key-for-a-private-ferry-message':changingConditions([keys,properties]),
 'workshop-verify-a-sealed-message-with-authenticated-encryption-and-distinguish-mac-from-hash':changingConditions([signatures,opened]),
 'workshop-encipher-and-read-a-village-puzzle-with-shifts-and-transpositions':changingConditions([firstPuzzle,swaps,puzzle]),
};
