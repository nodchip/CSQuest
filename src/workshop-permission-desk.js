import {gateBit,gateObjects,gateResults} from './policy-mechanism.js';
import {changingConditions,measurement,playEvents} from './workshop-measurements.js';

const people={mage:'記録係',courier:'配達係'};
const grants=gateResults('normal',0).map(({person,object})=>[person+'-'+object,person,object]);
const policy={
  prompt:'記録係は記録庫だけ、配達係は物資庫だけ読めます。まず庫ごとの名簿を整えて四組の結果を記しましょう。次に、同じ決まりを持ち主ごとの通行証で作ります。',
  controls:{...Object.fromEntries(grants.map(([id,person,object])=>[id,people[person]+'に'+gateObjects[object]+'を読む許しを付ける・外す'])),
    list:'空の名簿で試し直す',token:'何も書いていない通行証で試す'},
  start:()=>({kind:'list',mask:0}),
  send(s,a){
    if(a==='list'||a==='token')return {kind:a,mask:0,note:a==='list'?'庫ごとの名簿を用意しました。':'持ち主ごとの通行証を用意しました。'};
    const [,person,object]=grants.find(([id])=>id===a);
    const bit=gateBit(person,object);
    return {...s,mask:s.mask^bit,note:people[person]+'の'+gateObjects[object]+'を読む許しを'+(s.mask&bit?'外しました。':'付けました。')};
  },
  read:s=>[['許しを書く場所',s.kind==='list'?'庫ごとの名簿':'持ち主ごとの通行証'],
    ...gateResults('normal',s.mask).map(({person,object,actual})=>[people[person]+'・'+gateObjects[object],actual?'読める':'読めない'])],
  checks:{'名簿で二人分の許しをそろえる':s=>s.kind==='list'&&gateResults('normal',s.mask).every(row=>row.correct),
    '通行証でも同じ許しをそろえる':s=>s.kind==='token'&&gateResults('normal',s.mask).every(row=>row.correct)},
};

const allowed=(act,grant)=>act==='read'||grant==='write';
const access=changingConditions([measurement('同じ係が、台帳を読む頼みと書き込む頼みを出します。読む許しだけのときは、二つをそれぞれ試しましょう。次は書き込む許しも渡して、書き込みの返事を比べてね。',
  [['grant','渡した許し',{read:'読むだけ',write:'読み書きの両方'}],['act','頼み',{read:'台帳を読む',write:'台帳に書く'}]],
  ({grant,act})=>[['返事',allowed(act,grant)?act==='read'?'読むことができた':'書き込めた':'書き込む許しがない']],
  [{grant:'read',act:'read'},{grant:'read',act:'write'},{grant:'write',act:'write'}])]);

const identity={
  prompt:'注文係が、注文台帳に一件書くよう頼みました。最初は本人の証を見る前に受付し、返事を控えと照らしましょう。次に証を見て、担当外の保管台帳への書き込みを頼みます。最後は注文台帳に戻して正しい一件を記し、控えを見てください。',
  controls:{verify:'注文係本人の証を確かめる',other:'保管台帳への頼みに変える',own:'注文台帳への頼みに戻す',submit:'書き込みの頼みを受ける',audit:'受付の控えを開く',reset:'証を確認する前へ戻す'},
  start:()=>({verified:false,book:'own',count:5,last:null,audit:null,written:false}),
  send(s,a){
    if(a==='reset')return {...identity.start(),note:'本人の証を確かめる前に戻しました。'};
    if(a==='verify')return {...s,verified:true,note:'注文係本人の証を確認しました。'};
    if(a==='other'||a==='own')return {...s,book:a,note:'頼まれた台帳が変わりました。'};
    if(a==='audit')return {...s,audit:s.last,note:s.last?'窓口の返事を控えで照合しました。':'まだ控えはありません。'};
    if(!s.verified)return {...s,last:'本人の証を調べていない',audit:null,note:'本人の証を確かめてから頼みを扱います。'};
    if(s.book==='other')return {...s,last:'この係にこの台帳を書く許しはない',audit:null,note:'担当外の台帳は変更していません。'};
    if(s.written)return {...s,note:'この注文は台帳に記入済みです。'};
    return {...s,count:s.count+1,last:'許しがあり一件記した',audit:null,written:true,note:'注文台帳に一件記しました。'};
  },
  read:s=>[['本人の証',s.verified?'確認済み':'未確認'],['注文台帳',s.count+'件'],['控え',s.audit??'まだ開いていない']],
  checks:{'本人を確かめる前の頼みは通らない':s=>s.audit==='本人の証を調べていない',
    '証を確かめても担当外の変更は通らない':s=>s.audit==='この係にこの台帳を書く許しはない'&&s.count===5,
    '許された注文が台帳と控えに残る':s=>s.audit==='許しがあり一件記した'&&s.count===6},
};

const transition={
  prompt:'配達係を記録係に移し、古い許しを返す前に物資庫を読めるか確かめます。次に古い許しを外し、記録庫の許しを渡して両方を試しましょう。物資庫を今日だけ読む臨時の許しを渡す場合も、閉店前と後を比べてね。',
  controls:{move:'記録係へ持ち場を移す',revoke:'古い物資庫の許しを返してもらう',grant:'記録庫を読む許しを渡す',records:'記録庫を読めるか確かめる',
    supplies:'物資庫を読めるか確かめる',borrow:'物資庫を今日だけ読む許しを渡す',close:'今日の工房を閉める',reset:'配達係の仕事から始める'},
  start:()=>({role:'courier',supplies:true,records:false,expires:false,closed:false,checked:null}),
  send(s,a){
    if(a==='reset')return {...transition.start(),note:'配達係の持ち場から始めます。'};
    if(a==='move')return {...s,role:'keeper',checked:null,note:'持ち場を変えました。台帳の許しはまだ見直していません。'};
    if(a==='revoke')return {...s,supplies:false,checked:null,note:'前の持ち場の許しを返してもらいました。'};
    if(a==='grant'&&s.role==='keeper')return {...s,records:true,checked:null,note:'記録庫を読む許しを渡しました。'};
    if(a==='borrow'&&s.role==='keeper'&&!s.closed)return {...s,expires:true,checked:null,note:'閉店まで物資庫を読めます。'};
    if(a==='close')return {...s,expires:false,closed:true,checked:null,note:'工房を閉め、臨時の許しが終わりました。'};
    if(a==='records'||a==='supplies'){
      const permitted=a==='records'?s.records:s.supplies||s.expires;
      const name=a==='records'?'記録庫':'物資庫';
      return {...s,checked:{target:a,permitted},note:name+(permitted?'を読めた':'を読む許しがない')};
    }
    return {...s,note:'持ち場と、その日に有効な許しを確かめましょう。'};
  },
  read:s=>[['持ち場',s.role==='keeper'?'記録係':'配達係'],['今回の返事',s.checked?s.note:'まだ確かめていない'],
    ['物資庫の臨時の許し',s.expires?'閉店まで':s.closed?'終了':'なし']],
  checks:{'持ち場を変えるだけでは古い許しが残る':s=>s.role==='keeper'&&s.supplies&&s.checked?.target==='supplies'&&s.checked.permitted,
    '記録係が記録庫を読める':s=>s.records&&s.checked?.target==='records'&&s.checked.permitted,
    '古い許しを返すと物資庫が読めない':s=>!s.supplies&&!s.expires&&!s.closed&&s.checked?.target==='supplies'&&!s.checked.permitted,
    '今日だけ物資庫を読める':s=>!s.supplies&&s.expires&&s.checked?.target==='supplies'&&s.checked.permitted,
    '閉店後は物資庫を読めない':s=>s.closed&&!s.supplies&&s.checked?.target==='supplies'&&!s.checked.permitted},
};

const events=playEvents([policy,identity,transition]);
const at=i=>i===1?access:events;
const pos=i=>[0,0,1,2][i];
export const workshopPermissionDesk={
  'workshop-read-the-credential-and-check-the-permission':{
    prompts:[events.prompts[0],access.prompts[0],...events.prompts.slice(1)],
    start:i=>at(i).start(pos(i)),
    controls:i=>at(i).controls(pos(i)),
    apply:(s,a,i)=>at(i).apply(s,a,pos(i)),
    view:(s,i)=>at(i).view(s,pos(i)),
    complete:(i,s)=>at(i).complete(pos(i),s),
    pending:(i,s)=>at(i).pending(pos(i),s),
  },
};
