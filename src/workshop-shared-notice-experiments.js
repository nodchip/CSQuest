import {changingConditions,measurement} from './workshop-measurements.js';
import {colorGrid} from './workshop-graphics-experiments.js';

const dark=[37,49,63],blue=[112,168,221],gold=[225,181,101],green=[117,184,139],red=[218,109,93];
const strip=(cells,caption)=>colorGrid(cells,cells.length,caption,26);
const signs=[
  {name:'今すぐ相談したい門番',channel:'live'},
  {name:'夕方に来る旅人',channel:'record'},
  {name:'水晶を使わない旅人',channel:'paper'},
];
const plans={live:['live'],paper:['paper'],all:['live','record','paper']};
const display=['plan','知らせの届け方',{live:'その場で話す',paper:'分かれ道に紙だけ置く',all:'話し、決定を書き、紙も置く'}];
function notices(plan){
  return signs.map(({channel})=>plans[plan].includes(channel));
}
function updateChannels({update}){
  return ['口頭の話','あとで読む書き付け','分かれ道の紙'].map((name,index)=>[name,index===0||update==='both'||(index===1&&update==='record')?'夕方の迂回路':'朝の迂回路のまま']);
}
const channels=changingConditions([
  measurement('閉じた門の代わりに通る道を決めます。門番は今すぐ相談し、夕方に来る旅人はあとから知らせを読みます。水晶を持たず、分かれ道の紙を読む人もいます。知らせ方を変えて、誰に間に合うか見ましょう。',
    [display],({plan})=>notices(plan).map((heard,i)=>[signs[i].name,heard?'間に合う':'使う手段では届かない']),
    [{plan:'live'},{plan:'paper'},{plan:'all'}],({plan})=>
      strip(notices(plan).map(heard=>heard?green:red),'左から門番、夕方の旅人、水晶を使わない旅人。緑は知らせを受け取れる人。')),
  measurement('夕方になり、迂回路が変わりました。すぐの相談で決まった道を、あとで読む書き付けと分かれ道の紙にも伝えます。片方だけ書き替えた場合と、係が両方へ新しい時刻と道を書いた場合を試します。',
    [['update','夕方の決定を伝える先',{none:'口頭で伝えるだけ',record:'口頭と書き付け',both:'口頭と書き付けと分かれ道の紙'}]],updateChannels,
    [{update:'none'},{update:'record'},{update:'both'}]),
]);

const nodes={east:'東',center:'中央',west:'西',mountain:'山'};
const paths=[['east','center'],['center','west'],['center','mountain'],['west','mountain']];
function reachable({stop,repair}){
  const edges=(repair==='add'?[...paths,['east','west']]:paths).filter(edge=>!edge.includes(stop));
  const visited=new Set(['east']);
  for(const node of visited){
    for(const [a,b] of edges){
      if(a===node)visited.add(b);
      if(b===node)visited.add(a);
    }
  }
  return visited;
}
function delivered({order,rule}){
  const east={message:'西門は閉鎖中',revision:2};
  const west={message:'西門は夕方に開く（未確認）',revision:2};
  const stack=order==='east'?[east,west]:[west,east];
  if(rule==='check'&&stack[0].revision===stack[1].revision)return {shown:'西門に向かう前に、通れるか確認を',pending:'二つを残し、門番の確認を待つ'};
  return {shown:stack.at(-1).message,pending:'最後に届いた方が先の書き付けを消した'};
}
const relays=changingConditions([
  measurement('東の工房から山へ知らせを送ります。東は中央に、中央は西と山に、西も山につながります。どの中継を止めると山へ届かなくなるか試し、東と西を直接つなぐ場合も確かめてください。',
    [['stop','止まった中継',{west:'西',center:'中央'}],['repair','東と西のつなぎ方',{none:'今のまま',add:'東と西を直接つなぐ'}]],settings=>{
      const seen=reachable(settings);
      return [['東から届く先',[...seen].filter(node=>node!=='east').map(node=>nodes[node]).join('、')||'なし'],
        ['山に届くか',seen.has('mountain')?'届く':'届かない']];
    },[{stop:'west',repair:'none'},{stop:'center',repair:'none'},{stop:'center',repair:'add'}],settings=>
      strip(Object.keys(nodes).map(node=>node===settings.stop?dark:reachable(settings).has(node)?green:red),
        '左から東、中央、西、山。緑は東から届く場所。灰色は止まった中継。')),
  measurement('連絡が戻り、東と西が同じ古い帳面に書いた知らせが届きました。届く順を変え、最後の知らせだけを使う場合と、共通の控えから変わった所を並べて門番に確かめる場合を比べます。',
    [['order','先に届く知らせ',{east:'東から閉鎖中と届く',west:'西から開く時刻の案が届く'}],
      ['rule','受け取った帳面の扱い',{last:'最後に届いた方を載せる',check:'別々に残して門番へ確認する'}]],settings=>{
      const {shown,pending}=delivered(settings);
      return [['旅人へ出した知らせ',shown],['帳面に残ったこと',pending]];
    },[{order:'east',rule:'last'},{order:'west',rule:'last'},{order:'east',rule:'check'}]),
]);

const channelsOfGathering=['signal','方向の伝え方',{gesture:'案内役が東を指す',text:'東門と書いた札も出す',kept:'あとで読める控えも残す'}];
const arrivals=[
  {name:'姿を見ている人',ways:['gesture','text','kept']},
  {name:'文字だけを読んでいる人',ways:['text','kept']},
  {name:'合図のあとで戻った人',ways:['kept']},
];
function report({channel,steward}){
  const readers=channel==='public'?8:1;
  return {readers,owner:steward==='named'?'担当が事情を確認':'確認する係が決まっていない',
    reply:steward==='named'?'本人に決定の理由と見直す方法が届く':'本人への返事がない'};
}
const gathering=changingConditions([
  measurement('広場での言い合いについて、事情を広めずに話したい人が来ました。みんなに相談を見せる場合と、係だけが読む場合を比べます。確認する係を決めると、その人に返事が届くでしょうか。',
    [['channel','相談を読む人',{public:'広場にいる全員',private:'受付の係だけ'}],
      ['steward','相談の確認',{none:'誰が確認するか決めていない',named:'担当が事情を確認し、本人に返事をする'}]],settings=>{
      const {readers,owner,reply}=report(settings);
      return [['相談の内容を読める人',readers+'人'],['相談を受けたあと',owner],['相談した人への返事',reply]];
    },[{channel:'public',steward:'none'},{channel:'private',steward:'none'},{channel:'private',steward:'named'}],settings=>{
      const {readers}=report(settings);
      return strip(Array.from({length:8},(_,i)=>i<readers?blue:dark),'青は相談の内容を読める人。');
    }),
  measurement('広場の案内役が人々を東門へ呼びます。姿を見ている人、文字だけを読む人、合図が終わってから戻る人がいます。身ぶりと文字を出し、決まった知らせを残すと誰まで受け取れるか試します。',
    [channelsOfGathering],({signal})=>arrivals.map(({name,ways})=>[name,ways.includes(signal)?'東門へ進める':'向かう先が分からない']),
    [{signal:'gesture'},{signal:'text'},{signal:'kept'}]),
]);

const policy=['policy','次の書き付けの扱い',{latest:'最後に届いた札を載せる',checked:'書き始めた版を照合する'}];
function ledger({pair,policy,role='keeper'}){
  const edits=[{base:7,value:'西門は閉まった'},
    pair==='same'?{base:7,value:'西門は通れる'}:{base:8,value:'現地で確かめた後、西門が開いた'}];
  let revision=7,notice='西門の予定を確認中';
  const proposals=[];
  for(const [index,edit] of edits.entries()){
    const stale=edit.base!==revision;
    if((index===1&&role==='scribe')||(policy==='checked'&&stale)){
      proposals.push(edit);
      continue;
    }
    revision++;
    notice=edit.value;
  }
  return {notice,revision,proposals};
}
const collaboration=changingConditions([
  measurement('先に、嵐で西門を閉めたという知らせが届きます。次の人が古い帳面の予定を写した場合と、新しい版を読んでから現地で門が開いたことを確かめた場合を試しましょう。',
    [['pair','次に届く知らせ',{same:'第7版の古い予定を写した札',new:'第8版を読んだ後、再開を確かめた札'}],policy],settings=>{
      const {notice,revision,proposals}=ledger(settings);
      return [['旅人が見た知らせ',notice],['公開した帳面','第'+revision+'版'],
        ['確認に回した書き付け',proposals.length+'件']];
    },[{pair:'same',policy:'latest'},{pair:'same',policy:'checked'},{pair:'new',policy:'checked'}],settings=>{
      const {notice,proposals}=ledger(settings);
      return strip([blue,notice==='西門は閉まった'?red:green,proposals.length?gold:dark],'左は帳面、中央は旅人が読んだ門の状態、金色は確認待ちの書き付け。');
    }),
  measurement('書き手は現地にいなくても案を出せます。門番は現地の情報を確かめてから知らせを出します。二人が同時に書いたあと、書き手が案を出す場合と、門番が確かめて公開する場合を試します。',
    [['role','最後の書き付けを扱う人',{scribe:'案を出す書き手',keeper:'現地を確かめる門番'}],policy],settings=>{
      const {revision,proposals,notice}=ledger({pair:'same',...settings});
      return [['旅人に公開された版','第'+revision+'版'],['旅人が見た知らせ',notice],
        ['係だけが読める確認待ちの案',proposals.length+'件']];
    },[{role:'scribe',policy:'checked'},{role:'keeper',policy:'latest'},{role:'keeper',policy:'checked'}]),
]);

export const workshopSharedNoticeExperiments={
  'workshop-combine-live-and-recorded-notices-with-a-paper-copy':channels,
  'workshop-find-a-relay-gap-and-coordinate-edits-from-two-villages':relays,
  'workshop-coordinate-a-shared-gathering-with-text-and-avatar-gestures':gathering,
  'workshop-test-a-conflicting-edit-in-a-shared-route-ledger':collaboration,
};
