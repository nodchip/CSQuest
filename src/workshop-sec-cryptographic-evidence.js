import { changingConditions, measurement } from './workshop-measurements.js';

function optionalProof(caption,label,run){
 return {
  caption,
  render(document){
   const result=document.createElement('div'),button=document.createElement('button'),note=document.createElement('p');
   button.type='button';
   button.textContent=label;
   note.setAttribute('role','status');
   button.onclick=async()=>{
    button.disabled=true;
    note.textContent='この端末で調べています。';
    try{note.textContent=await run(document.defaultView.crypto.subtle);}
    catch{note.textContent='この端末では、試しの札を確認できませんでした。';}
    finally{button.disabled=false;}
   };
   result.append(button,note);
   return result;
  },
 };
}

const exchangeChoices={
 east:['東が西から届いた公開の札を使う','西から受け取った札と東が持っていた鍵を使う'],
 west:['西が東から届いた公開の札を使う','東から受け取った札と西が持っていた鍵を使う'],
 both:['東と西が作った結果を照らし合わせる','二つの道具が同じ長さの同じ結果を得る'],
};
const agreement=measurement('東と西の港で、それぞれの鍵は手元に残し、渡せる札だけを交換しました。相手の札を手元の鍵と合わせ、二人の結果が同じかを確かめよう。',
 [['side','鍵を作る係',Object.fromEntries(Object.entries(exchangeChoices).map(([key,[label]])=>[key,label]))]],
 ({side})=>[['使う札と結果',exchangeChoices[side][1]],
  ['相手が正しいか','鍵を合わせたことのほかに、札を渡した相手を確かめる']],
 Object.keys(exchangeChoices).map(side=>({side})),
 ({side})=>side==='both'?optionalProof('この端末で、東と西が持つ試しの鍵の働きを見られます。','東と西の試しの鍵を照らし合わせる',async subtle=>{
  const name='X25519';
  const east=await subtle.generateKey(name,false,['deriveBits']);
  const west=await subtle.generateKey(name,false,['deriveBits']);
  const a=new Uint8Array(await subtle.deriveBits({name,public:west.publicKey},east.privateKey,256));
  const b=new Uint8Array(await subtle.deriveBits({name,public:east.publicKey},west.privateKey,256));
  return a.length===32&&a.every((value,i)=>value===b[i])
   ?'東と西の控えに並んだ32個の数が、同じ順でそろいました。相手の確認に使う控えは別に照合します。'
   :'東と西の結果が一致しませんでした。';
 }):undefined);

const identify=measurement('二人に同じ鍵ができたと分かりました。明日の手紙を西へ送るために、札の相手が正しいか、前に確かめた控えと照らし合わせよう。',
 [['proof','相手についてある控え',{only:'二つの道具で同じ鍵ができたという控えだけ',also:'渡した札の印を、前から知っている西の控えと照らした記録'}]],
 ({proof})=>[['正しい相手に送れるか',proof==='only'?'鍵が合った。西の係かどうかは確認していない':'鍵が合い、渡した札は西の係のものと確かめた']],
 [{proof:'only'},{proof:'also'}]);

const forms={
 digest:['前に信頼できる道で受け取った、本文の目印','同じ本文なら目印が一致する。送り主はこの確認だけでは分からない'],
 signature:['本文と、係の署名の控え','その本文の署名が、確かめた係の鍵で合うか調べる'],
 covered:['中身を読ませない封じ方','署名とは別に、読むための鍵を使う'],
};
const distinctions=measurement('同じ荷物の札か、確かめた係が送った札か、中を読ませたくないか。三つの目的に対して、手元の控えで何が分かるか比べよう。',
 [['method','港に届いたもの',Object.fromEntries(Object.entries(forms).map(([key,[label]])=>[key,label]))]],
 ({method})=>[['確認できること',forms[method][1]]],Object.keys(forms).map(method=>({method})));
const verify=measurement('「荷は二箱」の札にある係の印を確かめます。札と印がそろった控えと、別の内容と照らし合わせた時の返事を比べよう。',
 [['message','窓口へ渡す控え',{same:'確認用の元の札と、その印',different:'別の内容の札と、元の札の印'}]],
 ({message})=>[['係の印は合うか',message==='same'?'元の札に付いた印が合う':'この本文の印とは合わない'],
  ['さらに調べること','確かめた係の鍵が正しい出どころか']],
 [{message:'same'},{message:'different'}],
 ({message})=>optionalProof('試しの二枚で、同じ係の印を読み合わせます。','試しの札を、この端末で照らし合わせる',async subtle=>{
  const name='Ed25519',key=await subtle.generateKey(name,false,['sign','verify']);
  const text=new TextEncoder();
  const original=text.encode('Two parcels');
  const signed=await subtle.sign(name,key.privateKey,original);
  const result=await subtle.verify(name,key.publicKey,signed,message==='same'?original:text.encode('Three parcels'));
  return result?'元の札と印が、一緒に合いました。':'別の札には、元の印は合いませんでした。';
 }));

const signing=measurement('案内所に二枚の手紙があります。頼まれた手紙に係が印を付けた場合と、頼んでいない別の本文に同じ係の印が付いていた場合で、確認した控えを比べよう。',
 [['letter','届いた架空の手紙',{known:'頼んだ本文に印がある',changed:'頼んでいない本文に印がある'}]],
 ({letter})=>[['受け付けの扱い',letter==='known'?'用途と依頼を照らし合わせて受け取る':'由来が確かめられるまで、受付を止めて調べる']],
 [{letter:'known'},{letter:'changed'}]);

const marks=Array.from({length:8},(_,index)=>index);
const coincidences=measurement('八種類の印から一枚ずつ、毎回元の束へ戻して札を引きます。二枚と三枚で、同じ印が一組でも出る場合を全部数えよう。',
 [['count','引く札',{two:'二枚',three:'三枚'}]],
 ({count})=>{
  const pairs=marks.flatMap(a=>marks.map(b=>[a,b]));
  const outcomes=count==='two'?pairs:pairs.flatMap(pair=>marks.map(c=>[...pair,c]));
  const collisions=outcomes.filter(sequence=>new Set(sequence).size!==sequence.length).length;
  return [['全部の組',outcomes.length+'通り'],['同じ印が含まれる組',collisions+'通り'],
   ['同じ印を含む割合',(collisions/outcomes.length*100).toFixed(3)+'％']];
 },[{count:'two'},{count:'three'}]);
const anomalies=measurement('封を確かめる台で、いつもより長い返事や、いつもと違う部品の動きが記録されました。確かめられない手紙を渡す前に、見る控えと扱いを分けよう。',
 [['report','読む控え',{quiet:'頼んだ通りに返事が届いた',time:'手紙の種類によって待つ時刻が大きく違った',part:'途中で部品の動きが途切れ、印の照合が済まなかった'}]],
 ({report})=>[['窓口ですること',{quiet:'用途と検査の控えを確かめる',time:'秘密と結び付く違いか、同じ条件で点検する',
  part:'印をまた確かめ、結果が確認できるまで手紙を渡さない'}[report]]],
 [{report:'quiet'},{report:'time'},{report:'part'}]);

export const secCryptographicEvidence={
 'workshop-confirm-key-agreement-and-authenticate-the-other-station':changingConditions([agreement,identify]),
 'workshop-distinguish-an-integrity-fingerprint-from-a-verified-edwards-curve-signature':changingConditions([distinctions,verify]),
 'workshop-evaluate-cryptographic-failure-records-and-hold-unverified-results':changingConditions([signing,coincidences,anomalies]),
};
