import {changingConditions,measurement,playEvents} from './workshop-measurements.js';

const west={port:'西港',time:'09:35',ledger:'西の原本'};
const east={port:'東港',time:'未定',ledger:'東の原本'};
const guesses=[west,{...east,time:'09:50'}];
const receiving={
  prompt:'港の知らせを整理する係に、西と東の原本を渡します。自由に返してもらう場合と、港・時刻・原本の欄をそろえる場合で、係が受け取れる形を比べよう。時刻が決まっていない場合の頼み方も替えてみます。',
  controls:{note:'短い手紙で頼む',columns:'港・時刻・原本の欄を頼む',guess:'分からなくても時刻を埋めてもらう',keep:'未定のまま残してもらう',
    request:'西と東の原本を渡し、返事を受け取る'},
  start:()=>({form:'note',unknown:'keep',received:false,note:''}),
  send(state,action){
    if(action==='request')return {...state,received:true,note:'原本を渡して返事を受け取った。'};
    const field=action==='note'||action==='columns'?'form':'unknown';
    return {...state,[field]:action,received:false,note:'係への頼み方を替えた。'};
  },
  read({form,unknown,received}){
    if(!received)return [['返事の形',form==='note'?'短い手紙':'港・時刻・原本の欄'],['届いた返事','まだない']];
    const reply=unknown==='keep'?[west,east]:guesses;
    const text=form==='note'?reply.map(row=>row.port+'は'+row.time).join('、'):reply.map(row=>[row.port,row.time,row.ledger].join('／')).join('、');
    return [['届いた返事',text],['係が確認できる欄',form==='note'?'原本の欄がない':'港・時刻・原本'],
      ['東港の原本に書かれた時刻',east.time]];
  },
  checks:{
    '短い手紙には原本の欄がないことを記す':s=>s.received&&s.form==='note',
    '欄を作っても、推測させると東に時刻が入ることを記す':s=>s.received&&s.form==='columns'&&s.unknown==='guess',
    '東港は未定のまま、欄にそろえて返ってきたことを記す':s=>s.received&&s.form==='columns'&&s.unknown==='keep',
  },
};

function checkForm(reply){
  return reply.length===2&&reply.every(row=>row.port&&row.ledger&&/^(未定|(?:[01][0-9]|2[0-3]):[0-5][0-9])$/.test(row.time));
}
function checkSources(reply){
  return [west,east].filter(source=>!reply.some(row=>row.port===source.port&&row.time===source.time&&row.ledger===source.ledger))
    .map(source=>source.port);
}
const verify={
  prompt:'港・時刻・原本の欄がそろった返事が来ました。欄の確認と、原本との照合を別々に行います。照合してから掲示を試し、合わない時刻は係と一緒に確かめ直そう。',
  controls:{form:'港・時刻・原本の欄を確かめる',sources:'二つの原本と照らし合わせる',publish:'掲示できるか試す',correct:'係と原本を見直し、東港を未定に戻す'},
  start:()=>({reply:guesses,form:null,mismatches:null,result:null,note:''}),
  send(state,action){
    if(action==='form')return {...state,form:checkForm(state.reply),note:'返事の欄を確かめた。'};
    if(action==='sources'){
      const mismatches=checkSources(state.reply);
      return {...state,mismatches,note:mismatches.length?mismatches.join('・')+'の時刻が原本と違う。':'二つとも原本と合った。'};
    }
    if(action==='correct')return {reply:[west,east],form:null,mismatches:null,result:null,note:'係が原本で東港の「未定」を確かめた。もう一度検査しよう。'};
    const {form,mismatches}=state;
    if(form&&mismatches?.length===0)return {...state,result:'public',note:'西港09:35、東港は未定として掲示した。'};
    if(mismatches?.length)return {...state,result:'held',note:'原本と違う時刻があるので掲示を保留した。'};
    return {...state,result:null,note:'掲示する前に欄と原本を確かめよう。'};
  },
  read:({reply,form,mismatches,note})=>[['西港の返事',reply[0].time],['東港の返事',reply[1].time],
    ['欄の確認',form===null?'まだ見ていない':form?'必要な欄がそろった':'必要な欄がそろわない'],
    ['原本との照合',mismatches===null?'まだ見ていない':mismatches.length?mismatches.join('・')+'が合わない':'二つとも合った'],['したこと',note]],
  checks:{
    '最初の返事に必要な欄はそろうことを記す':s=>s.form&&s.reply===guesses,
    '原本と違う返事を掲示せず係に戻したことを記す':s=>s.result==='held',
    '原本に合わせて直し、二つの港を掲示したことを記す':s=>s.result==='public',
  },
};

const tickets={plain:['A','B'],repeat:['A','A','','B'],blank:['','']};
const expected={plain:2,repeat:2,blank:0};
function tally(rows,group){
  let work=0,count=0;
  const seen=new Set();
  for(const row of rows){
    work++;
    if(!row)continue;
    if(group){work++;if(seen.has(row))continue;seen.add(row);}
    count++;
  }
  return {work,count};
}
const counter=measurement('港の札は、空欄を飛ばし、同じ印なら一枚分と数えます。二つの仕掛けに同じ束を入れます。重なる札や空欄だけの束も通し、係が先に数えた値と比べよう。',
  [['tickets','札の束',{plain:'A・B',repeat:'A・A・空欄・B',blank:'空欄だけ'}]],
  ({tickets:batch})=>{
    const one=tally(tickets[batch],false).count,two=tally(tickets[batch],true).count, target=expected[batch];
    return [['係が規則で数えた値',target+'枚分'],['仕掛け一',one+'枚分'],['仕掛け二',two+'枚分'],
      ['係と同じ値を出した仕掛け',[one===target?'一':'',two===target?'二':''].filter(Boolean).join('と')]];
  },
  [{tickets:'plain'},{tickets:'repeat'},{tickets:'blank'}]);

const scaled=measurement('束が増える日を想定します。札一枚を読むのに一手、仕掛け二は印を見たことがあるか調べるのにも一手使います。量と札の中身を替え、同じ束で二つの仕掛けを比べよう。',
  [['size','同じ束を用意する回数',{1:'一束だけ',20:'二十束'}],
   ['tickets','一束の中身',{repeat:'重なりと空欄のある四枚',blank:'空欄の二枚だけ'}]],
  ({size,tickets:batch})=>{
    const rows=Array.from({length:Number(size)},()=>tickets[batch]).flat();
    const first=tally(rows,false),second=tally(rows,true);
    return [['読ませた札',rows.length+'枚'],['仕掛け一',first.count+'枚分・'+first.work+'手'],
      ['仕掛け二',second.count+'枚分・'+second.work+'手'],
      ['数え方の違い',first.count===second.count?'この束では同じ値':'同じ印をまとめるのは仕掛け二']];
  },
  [{size:1,tickets:'repeat'},{size:20,tickets:'repeat'},{size:20,tickets:'blank'}]);

export const workshopNoticeVerificationAndTicketTests={
  'workshop-check-a-structured-reply-from-a-mock-guild-notice-assistant':playEvents([receiving,verify]),
  'workshop-compare-two-counter-programs-on-duplicate-and-missing-ticket-cases':changingConditions([counter,scaled]),
};
