import {pattern,rows} from './workshop-patterned-notices.js';
import {invalid,normal,prior,task} from './workshop-checked-scripts.js';
import {changingConditions,measurement,playEvents} from './workshop-measurements.js';

const colors={blue:'青',amber:'琥珀',green:'緑'};
const show=items=>items.join('、')||'なし';
const showTag=([,id,color])=>id+'（'+colors[color]+'）';
const readable=line=>{
  const [label,color]=line.split(':');
  return (label.startsWith('lamp-')?'点灯札':'交換札')+' '+label.split('-')[1]+'・'+colors[color];
};
const numberForm=/^(?:lamp|burn)-([A-Z][0-9]+):(blue|amber|green)$/u;
function accepted(line,checks){
  if(checks.prefix&&checks.digits&&checks.color)return pattern.exec(line);
  const fields=numberForm.exec(line);
  if(!fields)return null;
  return (!checks.prefix||line.startsWith('lamp-'))&&(!checks.digits||fields[1].length===3)&&
    (!checks.color||fields[2]!=='green')?fields:null;
}
const switches={off:'確かめない',on:'確かめる'};
const verify=measurement('点灯札には、大文字一つと数字二つの番号を書き、色は青か琥珀にします。札の種類、番号、色のうち何を調べるか決め、見落としがなくなるか見よう。',
  [['prefix','札の種類',switches],['digits','番号の桁',switches],['color','青か琥珀か',switches]],
  values=>{
    const checks=Object.fromEntries(Object.entries(values).map(([name,v])=>[name,v==='on']));
    const result=rows.map(line=>[line,accepted(line,checks)]);
    return [...result.map(([line,match])=>[readable(line),match?'残す '+showTag(match):'除く']),
      ['受け取った札',result.filter(([,match])=>match).length+'枚']];
  },[{prefix:'on',digits:'off',color:'off'},{prefix:'on',digits:'on',color:'on'}]);

const valid=()=>rows.map(line=>pattern.exec(line)).filter(Boolean);
const ordering=measurement('点灯札の番号順に配達するそうです。同じ番号の札も別々に届いたので、枚数を保つ必要があります。そのまま並べる、番号順にする、同じ番号を一枚にする場合を比べよう。',
  [['way','札を並べる方法',{input:'届いた順',ordered:'番号順',one:'同じ番号なら一枚だけ'}]],
  ({way})=>{
    const tags=valid();
    if(way!=='input')tags.sort((a,b)=>a[1]<b[1]?-1:a[1]===b[1]?0:1);
    const selected=way==='one'?[...new Map(tags.map(tag=>[tag[1],tag])).values()]:tags;
    return [['番号と色',show(selected.map(showTag))],['札の枚数',selected.length+'枚']];
  },[{way:'input'},{way:'one'},{way:'ordered'}]);

const totals=measurement('青の灯りと琥珀の灯りを何個用意するか聞かれました。札の番号を聞く係と色ごとの個数を聞く係に、それぞれどんな控えを渡せるか調べよう。',
  [['view','控えの作り方',{ids:'番号ごとに数える',colors:'色ごとに数える'}]],
  ({view})=>{
    const count=new Map();
    for(const [,id,color] of valid()){
      const key=view==='colors'?colors[color]:id;
      count.set(key,(count.get(key)??0)+1);
    }
    return [...count].map(([key,num])=>[key,num+'枚']);
  },[{view:'ids'},{view:'colors'}]);
const review=measurement('受け取った札の控えを、点検、配達、灯りの支度に使います。あとから取り消しになった札もあるので、取り消したあとの控えも調べてね。',
  [['set','札の束',{all:'すべての札',removed:'青い札を一枚取り消した束'}],
   ['kind','頼まれた控え',{check:'点検の控え',order:'配達順の控え',colors:'色ごとの枚数'}]],
  ({set,kind})=>{
    const list=set==='all'?rows:rows.filter((line,i)=>i!==0);
    const tags=list.map(line=>pattern.exec(line)).filter(Boolean);
    if(kind==='check')return [['外した札',list.length-tags.length+'枚']];
    if(kind==='order')return [['配る順',show(tags.map(showTag).sort())]];
    return [['青',tags.filter(tag=>tag[2]==='blue').length+'枚'],['琥珀',tags.filter(tag=>tag[2]==='amber').length+'枚']];
  },[{set:'all',kind:'check'},{set:'all',kind:'order'},{set:'all',kind:'colors'},{set:'removed',kind:'colors'}]);

const value=name=>name.replaceAll('bridge','橋').replaceAll('forest','森');
const reading={
  prompt:'集落の受け取りを、場所と個数で記録しています。同じ帳面を使って場所ごとの合計と、受け取りがあった場所の一覧を作って比べよう。',
  controls:{counts:'場所ごとの合計を出す',roster:'受け取りがあった場所を一覧にする'},
  start:()=>({mode:null,draft:null}),
  send:(s,mode)=>({mode,draft:task(mode,normal).current,note:'帳面の同じ三行を点検し、頼まれた控えを作った。'}),
  read:s=>s.draft?[['新しい下書き',value(s.draft)]]:[],
  checks:{'場所ごとの合計を出す':s=>s.mode==='counts','受け取りがあった場所を一覧にする':s=>s.mode==='roster'},
};

const sources={missing:null,invalid,empty:[],normal};
const sourceNames={missing:'帳面がない棚',invalid:'読めない行のある帳面',empty:'空の帳面',normal:'三行とも読める帳面'};
const diagnosis={0:'読み終えた',2:'帳面が見つからない',3:'個数を読めない行がある'};
const causes={
  prompt:'棚を替えながら、どの帳面なら集計できるか確かめます。空の帳面と、帳面がない棚の違いも見よう。',
  controls:sourceNames,start:()=>({source:null,result:null}),
  send:(s,source)=>({source,result:task('counts',sources[source]),note:'帳面を選び、開ければ最後まで点検した。'}),
  read:s=>s.result?[['集計の報告',diagnosis[s.result.status]],
    ['掲示に使える結果',s.result.status?'前の掲示を使う':value(s.result.current)]]:[],
  checks:Object.fromEntries(Object.entries(sourceNames).map(([name,label])=>[label,s=>s.source===name])),
};

const publish={
  prompt:'広場には前回の掲示があります。読めない行のある帳面で、最初の行だけを読んで掲示を替えると何が残るか試します。次に前回の掲示に戻し、最後まで点検してから下書きを貼り出してね。',
  controls:{invalid:'読めない行のある帳面を選ぶ',normal:'三行とも読める帳面を選ぶ',
    early:'最初の行を読んだらすぐ掲示を替える',review:'最後まで読んで下書きを作る',post:'点検が済んだ下書きを貼り出す',
    reset:'前回の掲示に戻す'},
  start:()=>({source:'invalid',draft:null,published:prior,action:null,report:null}),
  send(s,a){
    if(a==='reset')return {...publish.start(),note:'前回の掲示に戻した。'};
    if(a==='invalid'||a==='normal')return {...s,source:a,draft:null,action:null,report:null,note:'点検する帳面を替えた。'};
    if(a==='post')return {...s,action:a,published:s.draft??s.published,note:s.draft?'点検した下書きに掲示を替えた。':'貼り出せる下書きがないので、今の掲示を残した。'};
    const rows=sources[s.source],result=task('counts',rows);
    const draft=result.status===0?result.current:null;
    const published=a==='early'?task('counts',rows.slice(0,1)).current:s.published;
    return {...s,draft,published,action:a,report:diagnosis[result.status],
      note:a==='early'?'途中の数字を貼ったあと、帳面の残りを確認した。':'最後の行まで点検した。'};
  },
  read:s=>[['今の掲示',value(s.published)],['貼り出せる下書き',s.draft?value(s.draft):'なし'],['点検の報告',s.report??'まだ点検していない']],
  checks:{'途中で貼った数字が残る例を見る':s=>s.source==='invalid'&&s.action==='early'&&s.published!==prior,
    '読めない行がある場合は前回の掲示を残す':s=>s.source==='invalid'&&s.action==='post'&&s.report===diagnosis[3]&&s.published===prior,
    '最後まで点検した新しい下書きを貼る':s=>s.source==='normal'&&s.action==='post'&&s.draft&&s.published===s.draft},
};

export const workshopCheckedNotices={
  'workshop-patterned-notices':changingConditions([verify,ordering,totals,review]),
  'workshop-checked-scripts':playEvents([reading,causes,publish]),
};
