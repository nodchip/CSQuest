import {influenceFrames} from './os-influences.js';
import {osCompatibilityRun} from './os-compatibility.js';
import {endToEndReplay} from './end-to-end.js';
import {changingConditions,measurement,playEvents} from './workshop-measurements.js';

const compare=changingConditions([
  measurement('新しい係に、箱の保管、便り、歌、共同の帳面の仕事を渡します。仕事に応じて何を確かめるか見てね。箱は持ち主と預かりに来た人の両方で試そう。',
    [['job','頼む仕事',{box:'預かった箱を開く',network:'届いた便りを受け取る',audio:'歌を届ける',parallel:'二人で帳面に書く'}],
      ['visitor','箱を開ける人',{owner:'持ち主本人',guest:'預かりに来た人'}]],
    ({job,visitor})=>{
      if(job==='box')return [['結果',visitor==='owner'?'持ち主なので開けた':'持ち主に確認を頼む']];
      const notes={network:'4番の便りが届いていると知らせる',audio:'音を先にためる',parallel:'順に帳面に書く'};
      return [['支度',notes[job]]];
    },[{job:'box',visitor:'owner'},{job:'box',visitor:'guest'},{job:'network'},{job:'audio'},{job:'parallel'}]),
  measurement('それぞれの仕事を二通りで動かします。便りを全部の窓口で探すか知らせを待つか、歌を先にためる量、帳面を順に使うかを比べよう。',
    [['job','調べる仕事',{network:'便り',audio:'歌',parallel:'共同の帳面'}],
      ['plan','支度',{plain:'窓口を順に見る・音を一つためる・同時に書く',ready:'届いた窓口だけ見る・音を三つためる・順に書く'}]],
    ({job,plan})=>{
      const frames=influenceFrames(job,Number(plan==='ready'));
      const [last]=frames.slice(-1);
      return job==='network'?[['確認した窓口',(plan==='ready'?1:frames.length)+'口'],['届いた便り','4番']]:
        [['最後に分かったこと',last]];
    },['network','audio','parallel'].flatMap(job=>['plain','ready'].map(plan=>({job,plan})))),
  measurement('新しい頼み方だけを受ける窓口と、古い頼み方も取り次ぐ窓口を比べます。古い道具で二枚の札、帳面に収まらない枚数、新しい道具で二枚の札を頼んでみよう。',
    [['desk','窓口',{modern:'新しい頼み方だけ',bridge:'古い頼み方も新しい係へ取り次ぐ'}],
      ['task','札の頼み方',{legacy:'古い頼み方で札を二枚',oversize:'古い頼み方で空きより多い札',modern:'新しい頼み方で札を二枚'}]],
    ({desk,task})=>{
      const app={legacy:'oldSafe',oversize:'oldUnsafe',modern:'newSafe'}[task];
      const result=osCompatibilityRun(desk==='bridge'?'bridge':'new',app);
      const response={unsupported:'頼み方に合う窓口がない',rejected:'帳面の空きに収まらない',ok:'札を2枚受け取った'};
      return [['窓口の返事',response[result.status]],['帳面の四つの枠',result.cells.slice(0,4).join('、')]];
    },[{desk:'modern',task:'legacy'},{desk:'bridge',task:'legacy'},{desk:'bridge',task:'oversize'},{desk:'bridge',task:'modern'}]),
]);
const first=['send','hop','hop','hop','hop','hop','hop'];
const resend=['timeout','send','hop','hop','hop','hop','hop','hop'];
const mail=playEvents([{
  prompt:'向こうの工房へ頼みごとを送ります。初めの返事が途中で消えたら、同じ番号で送り直し、二件分の仕事になっていないか確かめよう。',
  controls:{send:'手紙を送り、返事が消えるところまで進める',retry:'返事を待ち終え、同じ番号で送り直す',reset:'送り始めに戻す'},
  start:()=>({stage:0}),
  send(s,action){
    if(action==='reset')return {stage:0,note:'まだ何も送っていない。'};
    if(action==='send')return s.stage===0?{stage:1,note:'最初に送った手紙の返事が途中で消えた。'}:{...s,note:'送り直すには同じ番号を使おう。'};
    if(s.stage===0)return {...s,note:'最初の手紙を送っていない。'};
    return {stage:2,note:'受け手が同じ番号を見て、確認だけ返した。'};
  },
  read:s=>{
    const result=endToEndReplay('ack',s.stage===0?[]:s.stage===1?first:[...first,...resend]);
    return [['村に着いた手紙',result.arrivals+'通'],['引き渡した注文',result.delivered+'件'],
      ['窓口の返事',result.acknowledged?'受け渡しを確認した':'まだ確認できない']];
  },
  checks:{'最初の返事が消えた場面を記す':s=>s.stage===1,'同じ番号で送り直して確認を得る':s=>s.stage===2},
}]);
const mode=stage=>stage===2?mail:compare;
const position=stage=>[0,1,0,2][stage];
export const workshopOldToolNewShop={
  'workshop-keep-an-old-tool-working-in-a-new-shop':{
    prompts:[...compare.prompts.slice(0,2),mail.prompts[0],compare.prompts[2]],
    start:stage=>mode(stage).start(position(stage)),controls:stage=>mode(stage).controls(position(stage)),
    apply:(s,a,stage)=>mode(stage).apply(s,a,position(stage)),view:(s,stage)=>mode(stage).view(s,position(stage)),
    complete:(stage,s)=>mode(stage).complete(position(stage),s),pending:(stage,s)=>mode(stage).pending(position(stage),s),
  },
};
