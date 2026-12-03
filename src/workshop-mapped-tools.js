import {translateForgeAddress} from './forge-virtual-workbenches.js';
import {twoStageTranslate} from './two-stage-memory.js';
import {emulationOutcome} from './emulation-isolation.js';
import {createAdjust} from './workshop-one-binary-two-hosts.js';
import {changingConditions,measurement,playEvents} from './workshop-measurements.js';

const maps=measurement('琥珀と青の工房から、同じ670番の箱を探します。工房の地図で番号を読み替え、門番の地図で実際の置き場を確かめよう。',
  [['room','頼みに来た工房',{amber:'琥珀',blue:'青'}]],({room})=>{
    const {offset,guestAddress,hostAddress}=translateForgeAddress(room,670,'read');
    return [['工房の地図の行き先',guestAddress+'番'],['区切りの中の位置',offset],['箱の置き場',hostAddress+'番']];
  },[{room:'amber'},{room:'blue'}]);

const permits=measurement('琥珀と青の工房から、1番を書き直すように頼みます。どちらの地図で断られるか調べてね。それから青の工房で0番を書き直してみよう。',
  [['room','頼みに来た工房',{amber:'琥珀',blue:'青'}],['page','書き直すところ',{one:'1番',zero:'0番'}]],({room,page})=>{
    const {gp,frame,blocked}=twoStageTranslate(room==='amber'?'a':'b',page==='one'?1:0,3,'write');
    const reply=blocked==='guest'?'工房の地図で書き直しを断った':blocked==='host'?'門番の地図で書き直しを断った':'両方が書き直しを許した';
    return [['工房の行き先',gp+'番'],['門番の行き先',frame+'番'],['返事',reply]];
  },[{room:'amber',page:'one'},{room:'blue',page:'one'},{room:'blue',page:'zero'}]);

const shelves={book:['麻','木綿'],box:['羊毛','絹']};
const backing={
  prompt:'工房ではいつでも「仕立ての記録」の札から一行目を読みます。まず綴じた帳面から読んで記し、門番が裏の木箱へ道を替えたら同じ札から読み直そう。',
  controls:{read:'仕立ての記録の一行目を読む',swap:'向こう側の置き場を切り替える'},
  start:()=>({place:'book',last:null}),
  send(s,a){
    if(a==='swap')return {place:s.place==='book'?'box':'book',last:null,note:'頼みの届く場所を替えました。'};
    const last=shelves[s.place][0];
    return {...s,last,note:'同じ札から「'+last+'」と読めました。'};
  },
  read:s=>[['工房で使う札','仕立ての記録'],['門番が使う置き場',s.place==='book'?'綴じた帳面':'木箱'],['読んだ記録',s.last??'まだ読んでいない']],
  checks:{'綴じた帳面から読んだ':s=>s.place==='book'&&s.last!==null,'木箱から読み直した':s=>s.place==='box'&&s.last!==null},
};

const deliveries=measurement('麻・木綿・絹の札を順に開きます。一枚ずつ門番へ届ける方法と、三枚を一緒に渡す方法で、届いた札と届けた回数を比べよう。',
  [['delivery','札の渡し方',{single:'一枚ずつ届ける',grouped:'三枚まとめて渡す'}]],({delivery})=>{
    const requests=['麻','木綿','絹'];
    const batches=delivery==='grouped'?[requests]:requests.map(request=>[request]);
    return [['門番に届けた回数',batches.length+'回'],['読み終えた札',batches.flat().join('、')],['門番が確認した札',batches.flat().length+'枚']];
  },[{delivery:'single'},{delivery:'grouped'}]);

const mapConditions=changingConditions([maps,permits,deliveries]);
const mapEvents=playEvents([backing]);
const mapType=i=>i===2?mapEvents:mapConditions;
const mapIndex=i=>[0,1,0,2][i];

const layers=measurement('受付で「仕立ての仕事を始めたい」と伝えます。借りるものを替えて、頼みがどこに届くか見よう。',
  [['kind','受付で借りるもの',{machine:'独立した作業部屋',instructions:'図案を読む道具',rooms:'見える棚を分ける仕切り',service:'注文を届ける窓口',road:'伝言の道'}]],({kind})=>{
    const destinations={machine:'別々に起動する二つの作業部屋',instructions:'図案の印を読む台',rooms:'見える棚を分けた作業部屋',
      service:'空いた受付の係',road:'別々に決めた二つの道'};
    return [['届いた先',destinations[kind]]];
  },['machine','instructions','rooms','service','road'].map(kind=>({kind})));

const engines=measurement('旅の図案を試します。読み替える道具がない場合、道具を用意して仕切りを開けた場合、道具を用意して仕切った場合で、図案と隣の箱の違いを比べよう。',
  [['engine','読み替える道具',{native:'用意しない',emulated:'用意する'}],['wall','隣の箱との仕切り',{wall:'仕切る',open:'開ける'}]],({engine,wall})=>{
    const result=emulationOutcome('foreign',engine,wall);
    return [['旅の図案',result==='stopped'?'動かない':'動いた'],
      ['隣の箱',{stopped:'仕事を始めていない',visible:'見えた',denied:'開けない'}[result]]];
  },[{engine:'native',wall:'wall'},{engine:'emulated',wall:'open'},{engine:'emulated',wall:'wall'}]);

const portable=measurement('作業台に同じ計算の部品を載せます。東と西の台で、それぞれ−2、0、4を渡して、返ってくる数を記そう。',
  [['bench','使う台',{east:'東',west:'西'}],['input','渡す数',{below:'−2',zero:'0',four:'4'}]],({bench,input})=>{
    const value={below:-2,zero:0,four:4}[input];
    const result=createAdjust()(value);
    return [['動かした台',bench==='east'?'東':'西'],['部品が返した数',result]];
  },['east','west'].flatMap(bench=>['below','zero','four'].map(input=>({bench,input}))));

const setup=measurement('旅の図案で布を一枚仕上げます。図案を読める道具、布を測る物差し、隣の箱との仕切りを選び、仕事と箱がどうなるか見よう。',
  [['reader','読み替える道具',{no:'置かない',yes:'置く'}],
    ['tool','仕事に要る物差し',{no:'置かない',yes:'置く'}],['wall','隣の箱との仕切り',{open:'開ける',wall:'仕切る'}]],({reader,tool,wall})=>{
    const engine=reader==='yes'?'emulated':'native';
    const result=emulationOutcome('foreign',engine,wall);
    const reply=result==='stopped'?'図案の印を読めない':tool==='no'?'仕事に要る道具がない':
      result==='visible'?'仕事はできたが隣の箱も開く':'仕事ができ、隣の箱は守られた';
    return [['仕上がった布',result!=='stopped'&&tool==='yes'?'一枚':'なし'],['返事',reply]];
  },[{reader:'no',tool:'no',wall:'open'},{reader:'yes',tool:'no',wall:'open'},
    {reader:'yes',tool:'yes',wall:'open'},{reader:'yes',tool:'yes',wall:'wall'}]);

export const workshopMappedTools={
  'workshop-align-two-maps-before-opening-a-box':{
    prompts:[maps.prompt,permits.prompt,backing.prompt,deliveries.prompt],
    start:i=>mapType(i).start(mapIndex(i)),
    controls:i=>mapType(i).controls(mapIndex(i)),
    apply:(s,a,i)=>mapType(i).apply(s,a,mapIndex(i)),
    view:(s,i)=>mapType(i).view(s,mapIndex(i)),
    complete:(i,s)=>mapType(i).complete(mapIndex(i),s),
    pending:(i,s)=>mapType(i).pending(mapIndex(i),s),
  },
  'workshop-run-the-same-plan-with-different-tools':changingConditions([layers,engines,portable,setup]),
};
