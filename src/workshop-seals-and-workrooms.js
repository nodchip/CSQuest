import {byteHex,gfMultiply,mixColumn} from './aes-mix.js';
import {aesSbox} from './aes-differential.js';
import {seedSequence} from './entropy-seed.js';
import {pufDistance,pufReference} from './puf-measurement.js';
import {virtualWorks} from './virtual-machines.js';
import {changingConditions,measurement} from './workshop-measurements.js';

const fromHex=text=>text.match(/../g).map(part=>parseInt(part,16));
const slab=fromHex('00112233445566778899aabbccddeeff');
const key=fromHex('000102030405060708090a0b0c0d0e0f');
const engravedExample=fromHex('69c4e0d86a7b0430d8cdb78070b4c55a');
function exampleSeal(input){
  const schedule=[...key];
  let rcon=1;
  for(let offset=16;offset<176;offset+=4){
    let tail=schedule.slice(offset-4,offset);
    if(offset%16===0){
      tail=[tail[1],tail[2],tail[3],tail[0]].map(byte=>aesSbox[byte]);
      tail[0]^=rcon;
      rcon=gfMultiply(rcon,2);
    }
    tail.forEach((byte,i)=>schedule.push(byte^schedule[offset-16+i]));
  }
  let state=input.map((v,i)=>v^schedule[i]);
  for(let round=1;round<=10;round++){
    const substituted=state.map(v=>aesSbox[v]);
    state=state.map((_,i)=>{
      const row=i%4,col=Math.floor(i/4);
      return substituted[(col+row)%4*4+row];
    });
    if(round<10)state=[0,4,8,12].flatMap(i=>mixColumn(state.slice(i,i+4)));
    state=state.map((v,i)=>v^schedule[16*round+i]);
  }
  return state.map(byteHex).join('');
}
const sealSlab=measurement('印板を一枚入れて、工房に残った見本と同じ印が出るか確かめよう。最初の札を一つ変えたときも、できた印と見本を見比べてね。',
  [['slab','使う印板',{known:'見本と同じ札',changed:'端の印を一つ変えた札'}]],({slab:which})=>{
    const input=[...slab];
    if(which==='changed')input[0]^=1;
    const answer=exampleSeal(input);
    const differs=fromHex(answer).filter((byte,i)=>byte!==engravedExample[i]).length;
    return [['出来上がった印',answer.match(/.{8}/g).join(' ')],['見本と違う印',differs],
      ['見本と照合',differs===0?'同じ':'違った']];
  },[{slab:'known'},{slab:'changed'}]);
const sealBenches={plain:'いつもの台',inner:'組み込みの台',outer:'運んで使う台'};
const sealTime=measurement('封を付ける札は一枚の日と百枚の日があります。台の支度は束ごとに一度。運ぶ台を使ったときも、支度を含めた刻を数えよう。',
  [['bench','封をする台',sealBenches],['size','札の束',{'1':'一枚','100':'百枚'}]],({bench,size})=>{
    const [setup,each]={plain:[2,8],inner:[2,2],outer:[14,1]}[bench];
    return [['支度と移動',setup],['札だけの仕事',Number(size)*each],['全部の刻',setup+Number(size)*each]];
  },[{bench:'plain',size:1},{bench:'inner',size:1},{bench:'outer',size:1},{bench:'inner',size:100},{bench:'outer',size:100}]);
const arrivedSeals={good:'照合済みの封',rejected:'受け取り時の照合が不一致',waiting:'封をまだ照合していない'};
const inspectSeals=measurement('届いた札を開くのは、受け取りの封が合ったと番人が伝えたときだけです。到着順に札を取り、どの札の中身を使えるか確認してね。',
  [['record','番人から届いた返事',arrivedSeals]],({record})=>{
    const ok=record==='good';
    return [['照合した結果',record==='waiting'?'未確認':ok?'一致':'不一致'],
      ['使える知らせ',ok?'渡し舟は昼の鐘で出る':'知らせは開かない']];
  },Object.keys(arrivedSeals).map(record=>({record})));
const secretKinds={desk:'鍵を机に出す',chest:'鍵を番人の箱に預ける'};
const sealKey=measurement('仕事は帳面係に頼み、鍵は番人が預かることになりました。机に置く決まりと、箱に預けて封だけ頼む決まりで、何を外に持ち出せるか見よう。',
  [['kind','鍵の置き方',secretKinds],['act','頼むこと',{seal:'札に封をする',key:'鍵を受け取る'}]],({kind,act})=>{
    const permitted=act==='seal'||kind==='desk';
    return [['番人の返事',permitted?(act==='seal'?'封をした札を渡せる':'鍵を持ち出せる'):'鍵は箱に残す']];
  },[{kind:'desk',act:'key'},{kind:'chest',act:'key'},{kind:'chest',act:'seal'}]);

const rooms={a:'月の部屋',b:'星の部屋'};
const innerMap={a:{4:1},b:{4:1}};
const roomMaps={a:{1:{entry:'H12',write:true,number:7}},b:{1:{entry:'H29',write:false,number:10}}};
const allowedRoom=measurement('二つの部屋で同じ札4を持っています。部屋の中の棚と、外で対応する棚を順に調べれば、読む数が混ざらないことを確かめられます。',
  [['room','部屋',rooms],['slot','手元の番号',{'4':'4','5':'5'}],['op','したいこと',{read:'棚を読む',write:'棚の数を書き直す'}]],({room,slot,op})=>{
    const local=innerMap[room][slot];
    if(local===undefined)return [['外で開く棚','割り当てなし'],['結果','止めた']];
    const host=roomMaps[room][local],ok=op==='read'||host.write;
    return [['部屋で開く棚',local],['外で開く棚',host.entry],
      ['結果',ok?(op==='read'?'数 '+host.number:'書き込みを受け付けた'):'見るだけの棚なので止めた']];
  },[{room:'a',slot:4,op:'read'},{room:'b',slot:4,op:'read'},{room:'b',slot:4,op:'write'},{room:'a',slot:5,op:'read'}]);
const roomJobs={calc:'部屋で足し算をする',master:'工房全体で使う鐘を整備する',porter:'受け取った荷を棚へ置く'};
const roomHandler=measurement('部屋の仕事と、工房全体に関わる仕事を分けます。荷運びの道具は、誰が使っても割り当てた棚だけ開くように確かめよう。',
  [['job','作業',roomJobs],['shelf','割当て',{own:'その部屋に割り当てた棚',other:'別の部屋に割り当てた棚'}]],({job,shelf})=>{
    const answer=job==='calc'?'部屋だけで進める':job==='master'?'工房の番人に引き継ぐ':shelf==='own'?'割当てた棚へ荷を置いた':'この道具に許した棚ではない';
    return [['連絡の行き先',answer]];
  },[{job:'calc',shelf:'own'},{job:'master',shelf:'own'},{job:'porter',shelf:'own'},{job:'porter',shelf:'other'}]);
const foundations={containersOld:'古い土台を二つの部屋で使う',containersNew:'新しい土台を二つの部屋で使う',machines:'部屋に合う土台を一つずつ置く'};
const testRoom=measurement('月の工房は古い土台、星の工房は新しい土台で動きます。土台を共有して貸し出す場合と、部屋ごとに別の土台を置く場合で、動く道具を見よう。',
  [['setup','貸す部屋の支度',foundations]],({setup})=>{
    const config={host:setup==='containersOld'?'v1':'v2',guests:{old:'v1',new:'v2'}};
    return [['月の道具',virtualWorks(setup,config,'old')?'動いた':'動かなかった'],
      ['星の道具',virtualWorks(setup,config,'new')?'動いた':'動かなかった']];
  },Object.keys(foundations).map(setup=>({setup})));
const roomRules=measurement('新しい貸し部屋を開く前に、別の部屋と棚が重ならないかも確かめよう。入口の札に書かれた機能と、実際の棚の割当ては別々に見ます。',
  [['map','割当ての結果',{proper:'部屋ごとに別の棚',overlap:'同じ棚が二部屋に載った'}],['sight','入口で読めた札',{shown:'使える道具の印がある',hidden:'道具の印を見せていない'}]],({map,sight})=>{
    const [a,b]=['H12',map==='proper'?'H29':'H12'];
    return [['入口の印',sight==='shown'?'案内に載っている':'この入口からは確認できない'],
      ['二つの部屋の外の棚',a+'と'+b],['貸出しの点検',a===b?'棚が重なっている':'別々に開ける']];
  },[{map:'proper',sight:'shown'},{map:'overlap',sight:'shown'},{map:'proper',sight:'hidden'}]);

const staffSeals={verified:'工房の番人が保管した印',self:'部品に書いてある印'};
const plateRecords={good:'登録した版の部品',different:'違う版の部品'};
const originSeal=measurement('工房を開く前に、道具の版と持ち主の印を確かめます。番人が保管した記録から開くときと、部品に書いてある印だけを見るときで、分かることを見よう。',
  [['source','照合に使うもの',staffSeals],['plate','届いた部品',plateRecords]],({source,plate})=>{
    const known=source==='verified';
    return [['版の照合',!known?'照合できない':plate==='good'?'登録した版と一致':'登録した版と不一致'],
      ['開く判断',known&&plate==='good'?'開けられる':'番人に確認する'],['道具の持ち主の印','別に読み比べる']];
  },[{source:'verified',plate:'good'},{source:'verified',plate:'different'},{source:'self',plate:'good'}]);
const oldStones={
  same:['登録した石を読んだ印','10110010',true],
  weak:['登録した石の小さな揺れ','10110011',true],
  noisy:['登録した石の大きな揺れ','01110110',true],
  near:['似ている別の石','10100011',false],
  far:['色の違う別の石','01001101',false],
};
const identifyStone=measurement('同じ石を読み直しても、八つの印のうち何か所かは揺れます。別の石の印も読み、番人が預かった元の印との違いを数えよう。',
  [['sample','読んだ石',Object.fromEntries(Object.entries(oldStones).map(([id,[name]])=>[id,name]))]],({sample})=>{
    const [,answer]=oldStones[sample];
    return [['元の石の印',pufReference],['読んだ印',answer],['違った場所',pufDistance(pufReference,answer)]];
  },Object.keys(oldStones).map(sample=>({sample})));
const admission={0:'違いを認めない',1:'一か所まで認める',2:'二か所まで認める',3:'三か所まで認める'};
const newStones=Object.values(oldStones).concat([['潮風を浴びた登録済みの石','10100011',true],['よく似た別の石','10110000',false]]);
function countStoneErrors(samples,allowed){
  let denied=0,admitted=0;
  for(const [,answer,genuine] of samples){
    const approved=pufDistance(pufReference,answer)<=Number(allowed);
    if(genuine&&!approved)denied++;
    if(!genuine&&approved)admitted++;
  }
  return [['登録した石を誤って止めた数',denied],['別の石を誤って通した数',admitted]];
}
const stoneLimits=measurement('違いを何か所まで認めるか決めます。同じ石を止めてしまう数と、別の石を通してしまう数を、四つの決まりで別々に記録しよう。',
  [['allowed','違いを認める数',admission]],({allowed})=>countStoneErrors(Object.values(oldStones),allowed),
  Object.keys(admission).map(allowed=>({allowed})));
const repeatStones=measurement('潮風を浴びた石や、元の石によく似た別の石が増えました。前の決まりを使ったとき、譲れないことが守れるか点検し直そう。',
  [['sample','読む記録',{old:'前の五件',new:'新しい二件も加わる'}],['allowed','違いを認める数',{'0':admission[0],'1':admission[1]}]],
  ({sample,allowed})=>countStoneErrors(sample==='old'?Object.values(oldStones):newStones,allowed),
  [{sample:'old',allowed:1},{sample:'new',allowed:1},{sample:'new',allowed:0}]);

const seedCodes={same:'印3を二回使う',different:'印3から印7に替える'};
const sourceRecord=measurement('泉で最初の印を選ぶ仕事と、決まりに沿ってその続きを出す仕事があります。同じ最初の印を二回渡した場合と、印を変えた場合で、続きを確かめてね。',
  [['seed','最初に渡す印',seedCodes]],({seed})=>{
    const one=seedSequence(3),two=seedSequence(seed==='same'?3:7);
    return [['一度目に出た印',one.join('、')],['二度目に出た印',two.join('、')],
      ['二度の続き',one.every((v,i)=>v===two[i])?'同じ並び':'違う並び']];
  },[{seed:'same'},{seed:'different'}]);
const devices={seed:'最初の印を作る道具の記録',marks:'続きを作る道具の記録'};
const recordCalls={seed:309,marks:64};
const readyNotice=measurement('工房の日誌から二つの道具の記録を調べます。「用意できた」と書いた行を数える場合と、呼びかけた全部を成功と数える場合で、記録はどう違うかな。',
  [['device','読む日誌',devices],['rule','数え方',{ready:'受け取れた印だけ数える',all:'呼びかけた回をすべて数える'}]],({device,rule})=>{
    const amount=recordCalls[device];
    const record=Array.from({length:amount},(_,i)=>Math.floor((i+1)*64/amount)>Math.floor(i*64/amount));
    return [['呼びかけた回数',record.length],['受け取ったと数えた回数',rule==='all'?record.length:record.filter(Boolean).length],
      ['返事を受け取らなかった数',record.filter(ready=>!ready).length]];
  },[{device:'seed',rule:'ready'},{device:'seed',rule:'all'},{device:'marks',rule:'ready'}]);
const sourceStrings={usual:'01011001',flat:'00000000',cluster:'11110111',alternating:'01010101'};
function examineSource(word){
  const longest=Math.max(...word.match(/0+|1+/g).map(run=>run.length));
  const ones=[...word].filter(bit=>bit==='1').length;
  return {longest,ones,pass:longest<=3&&ones>=2&&ones<=6};
}
const sampleHealth=measurement('泉から八つの小さな印を読みました。同じ印が長く続いたり、一方に偏ったりしたら使うのを止めます。交互の並びだと、この二つの点検では何が起きるかな。',
  [['word','泉で読んだ並び',sourceStrings]],({word})=>{
    const result=examineSource(sourceStrings[word]);
    return [['同じ印が続いた数',result.longest],['1の印の数',result.ones],
      ['簡単な点検',result.pass?'通った':'止めた'],['次が分かる並び',word==='alternating'?'交互なので分かる':'この点検だけでは判断できない']];
  },Object.keys(sourceStrings).map(word=>({word})));
const markPolicy=measurement('泉が動く日、泉が使えない日、読んだ印におかしな並びが出た日があります。工房の仕事に使う印をどこから受け取れるか記録しよう。',
  [['condition','泉の様子',{usual:'いつもの泉の印',down:'泉を使えず番人が別の印を用意した',odd:'おかしな並びの印'}]],({condition})=>{
    const available=condition==='odd'?'記録を残して使用を止める':condition==='down'?'番人の承認した印を受け取る':'泉の異常はこの点検では見つからない';
    return [['工房での扱い',available]];
  },[{condition:'usual'},{condition:'down'},{condition:'odd'}]);

export const workshopSealsAndWorkrooms={
  'workshop-seal-the-records-at-the-right-workbench':changingConditions([sealSlab,sealTime,inspectSeals,sealKey]),
  'workshop-give-each-workroom-a-separate-map':changingConditions([allowedRoom,roomHandler,testRoom,roomRules]),
  'workshop-recognize-each-seal-without-confusing-their-marks':changingConditions([originSeal,identifyStone,stoneLimits,repeatStones]),
  'workshop-check-the-source-of-each-unpredictable-mark':changingConditions([sourceRecord,readyNotice,sampleHealth,markPolicy]),
};
