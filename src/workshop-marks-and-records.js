import {matches,methods} from './workshop-woven-records.js';
import {operations,run} from './workshop-marked-tools.js';
import {changingConditions,measurement,playEvents} from './workshop-measurements.js';

const jobs={writeNote:'文章を書き、控えの文を返す',writeNumber:'数を書き、控えの文を返す',
  writeCount:'文章を書き、行の数を返す',readNote:'文章を読み、控えの文を返す'};
const nameOnly=method=>method.name.startsWith('write');
const textsOnly=method=>method.arg==='String'&&method.result==='String';
const filters={name:nameOnly,text:textsOnly,both:matches};
const scope={
  prompt:'文章を受け取って控えの文を返す、書き込みの道具だけに記録を付けます。「書く」だけを調べる、渡すものと返るものだけを調べる、両方調べる場合を試そう。',
  controls:{name:'書く道具だけを調べる',text:'文章を渡し、文が返るかだけを調べる',both:'仕事の種類と、渡すものと返るものを調べる'},
  start:()=>({rule:null,tools:[]}),
  send:(s,rule)=>({rule,tools:methods.filter(filters[rule]),note:'選んだ条件で、四つの道具を調べた。'}),
  read:s=>s.rule?[...methods.map(job=>[jobs[job.name],s.tools.includes(job)?'控えを付ける':'対象外']),
    ['控えを付ける道具',s.tools.length+'つ']]:[],
  checks:{'書く道具を全部調べる':s=>s.rule==='name'&&s.tools.length===3,
    '文を渡して文が返る道具を調べる':s=>s.rule==='text'&&s.tools.length===2,
    '仕事の種類も文も確かめる':s=>s.rule==='both'&&s.tools.length===1},
};
const moments={
  prompt:'依頼する係が書く係を呼びます。呼んだ時点、書く係が仕事を始める時点、書く仕事そのものを、一つずつ記録できるようにしよう。',
  controls:{caller:'頼んだ時点の控えを付ける',worker:'書く係が始めた時点の控えを付ける',both:'両方の控えを付ける'},
  start:()=>({keep:null,trace:[]}),
  send(s,keep){
    const trace=[];
    if(keep==='caller'||keep==='both')trace.push('依頼する係が仕事を頼んだ');
    if(keep==='worker'||keep==='both')trace.push('書く係が仕事を始めた');
    trace.push('帳面に書いた');
    return {keep,trace,note:'一件の仕事を頼み、残った控えを集めた。'};
  },
  read:s=>s.keep?[['残った控え',s.trace.join(' → ')]]:[],
  checks:{'依頼する係の控えを取る':s=>s.keep==='caller','書く係が始めた時点の控えを取る':s=>s.keep==='worker',
    'どちらの時点も記録する':s=>s.keep==='both'},
};

const preparations={plain:'元の指示書を棚に置く',compile:'指示書を用意するときに控えの手順を加える',
  load:'作業台が指示書を読むときに控えの手順を加える'};
const labels={stored:'棚の指示書',loaded:'作業台の手順',result:'実際の仕事'};
const ready=mode=>({stored:mode==='compile',loaded:mode!=='plain'});
const readout=({stored,loaded,result})=>[[labels.stored,stored?'控えの手順あり':'元の指示書のまま'],
  [labels.loaded,loaded===null?'まだ読んでいない':loaded?'控えの手順あり':'控えの手順なし'],
  ...(result?[[labels.result,result]]:[])];
const report=(loaded,record)=>loaded&&record?'帳面に書き、控えを残した':'帳面に書いた';
const installation={
  prompt:'先に指示書に控えの手順を入れる場合と、台が指示書を読むところで加える場合を比べます。すでに読んだ手順に何も入っていなければ、控えを付ける設定を入れても控えは残りません。',
  controls:{...preparations,read:'棚の指示書を作業台に読ませる',enable:'控えを残す設定を入れる・外す',
    write:'今の作業台で書く',reset:'作業台が読む前まで戻る'},
  start:()=>({mode:'plain',stored:false,loaded:null,enabled:false,result:null}),
  send(s,a){
    if(a==='reset')return {...installation.start(),note:'作業台が読む前に戻した。'};
    if(Object.hasOwn(preparations,a)){
      if(s.loaded!==null)return {...s,note:'もう指示書を読み込んでいる。読む前へ戻して、別の準備を試そう。'};
      return {...s,mode:a,stored:ready(a).stored,result:null,note:'棚に置く指示書の用意を変えた。'};
    }
    if(a==='read')return {...s,loaded:ready(s.mode).loaded,result:null,note:'作業台が指示書を読んだ。'};
    if(a==='enable')return {...s,enabled:!s.enabled,result:null,note:'控えを出すかどうかの設定だけを変えた。'};
    if(s.loaded===null)return {...s,note:'先に指示書を作業台へ読ませよう。'};
    return {...s,result:report(s.loaded,s.enabled),note:'今の準備で帳面に書いた。'};
  },
  read:s=>[...readout(s),['控えの設定',s.enabled?'入っている':'外してある']],
  checks:{'元の指示書を読んだあとに設定を入れても控えは出ない':s=>s.mode==='plain'&&s.enabled&&s.result==='帳面に書いた',
    '先に指示書に手順を加える':s=>s.mode==='compile'&&s.enabled&&s.result==='帳面に書き、控えを残した',
    '作業台が読む時点で手順を加える':s=>s.mode==='load'&&s.enabled&&s.result==='帳面に書き、控えを残した'},
};
const storage={
  prompt:'同じ書き込みを、控えの手順がない指示書、先に手順を加えた指示書、作業台が読むときに手順を加えた指示書で試します。棚に残る指示書と、実際の控えを比べよう。',
  controls:preparations,
  start:()=>({mode:null}),
  send(s,mode){
    const setup=ready(mode);
    return {mode,...setup,result:report(setup.loaded,true),note:'同じ書き込みを、選んだ準備で行った。'};
  },
  read:s=>s.mode?readout(s):[],
  checks:Object.fromEntries(Object.entries(preparations).map(([mode,description])=>[description,s=>s.mode===mode])),
};

const labelsFor={write:'帳面に書く',repair:'道具を直す',read:'帳面を読む'};
const operationNames=Object.fromEntries(operations.map(operation=>[operation.name,labelsFor[operation.name]]));
const checked=(operation,wrapped)=>run(operation,wrapped).split(' → ').map(item=>
  item.startsWith('記録:')?'仕事の控えを残した':labelsFor[operation.name]).join(' → ');
const mark=measurement('書く道具と修理道具には控えが必要という目印を付けました。直接使う場合と、係が目印を見てから使う場合で、控えがどう変わるか確かめよう。',
  [['tool','使う道具',operationNames],['entry','道具を動かす方法',{direct:'そのまま使う',clerk:'目印を読む係を通す'}]],
  ({tool,entry})=>{
    const operation=operations.find(item=>item.name===tool);
    return [['目印',operation.marked?'付いている':'付いていない'],['仕事の順',checked(operation,entry==='clerk')]];
  },[{tool:'write',entry:'direct'},{tool:'write',entry:'clerk'},{tool:'repair',entry:'clerk'},{tool:'read',entry:'clerk'}]);

const commonModes={manual:'仕事の手順から控えの係に頼む',mark:'目印を読み取って控えの係に頼む',
  drafted:'手順を書き換える台が作った下書きを使う'};
const common=measurement('控えの仕事を一人の係にまとめます。道具から直接頼む、目印を読んで頼む、作業台に指示の下書きを作ってもらう場合を試そう。下書きは採用するまで使いません。',
  [['mode','控えの係を呼ぶ方法',commonModes],['use','作業台が作った下書き',{no:'採用しない',yes:'指示書に採用する'}]],
  ({mode,use})=>{
    const passes=mode!=='drafted'||use==='yes';
    return [['修理をすると',checked(operations.find(o=>o.name==='repair'),passes)],
      ['読むだけだと',checked(operations.find(o=>o.name==='read'),passes)]];
  },[{mode:'manual'},{mode:'mark'},{mode:'drafted',use:'no'},{mode:'drafted',use:'yes'}]);
const choose=measurement('修理のときにだけ控えを残します。読む道具にも付けた場合、修理の道具だけに付けた場合、修理の目印を読まずに使った場合の違いを試そう。',
  [['scope','控えを付ける指示',{all:'両方に付ける',repair:'修理だけに付ける'}],
    ['entry','道具の入口',{direct:'目印を読まない',clerk:'目印を読む係を通す'}]],
  ({scope,entry})=>['repair','read'].map(name=>[labelsFor[name],checked({name,marked:scope==='all'||name==='repair'},entry==='clerk')]),
  [{scope:'all',entry:'clerk'},{scope:'repair',entry:'direct'},{scope:'repair',entry:'clerk'}]);

export const workshopMarksAndRecords={
  'workshop-woven-records':playEvents([scope,moments,installation,storage]),
  'workshop-marked-tools':changingConditions([mark,common,choose]),
};
