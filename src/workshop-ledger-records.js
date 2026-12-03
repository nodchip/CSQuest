import {filePermissionAllowed} from './file-permissions.js';
import {changingConditions,measurement,playEvents} from './workshop-measurements.js';

const resetMap=()=>({mounted:false,visited:false,opened:null,restored:false});
const local='本館の案内';
const distant='遠くの書庫の案内';
const current=s=>s.mounted?distant:local;
const map={
  prompt:'本館の案内を先に開いて、その内容を記そう。遠くの書庫への道をつないでから、道の先の案内と、手元で開いている本を見比べます。最後に道を外してから見直そう。',
  controls:{open:'道をたどって本を開く',mount:'遠くの書庫への道をつなぐ',unmount:'遠くの書庫への道を外す',reset:'本を開く前に戻す'},
  start:resetMap,
  send(s,a){
    if(a==='reset')return {...resetMap(),note:'本を開く前に戻しました。'};
    if(a==='open')return {...s,opened:current(s),note:'道の先で見つけた本を手元で開きました。'};
    if(a==='mount')return {...s,mounted:true,visited:true,note:'道の先が変わりました。'};
    return {...s,mounted:false,restored:s.visited,note:'本館へ通じる道に戻りました。'};
  },
  read:s=>[['案内の先',current(s)],['開いている本',s.opened??'まだ開いていない']],
  checks:{'本館の案内を手元で開いた':s=>!s.visited&&s.opened===local,
    '道の先だけが変わった':s=>s.mounted&&s.opened===local,
    '道を外すと本館が見えた':s=>!s.mounted&&s.restored},
};
const permits=measurement('書庫に入る許し、名札を付け替える許し、台帳の本文を書く許しを変えます。入れないときに本文が読めるか、本文に書ければ名札も外せるか試そう。',
  [['door','書庫の許し',{walk:'入れる',shut:'入れない',change:'入れて名札も替えられる'}],
    ['leaf','台帳の許し',{read:'読める',write:'読み書きできる'}],['work','頼み',{read:'台帳を読む',remove:'名札を外す'}]],({door,leaf,work})=>{
    const allowed=filePermissionAllowed({walk:5,shut:4,change:7}[door],leaf==='read'?4:6,work==='read'?'read':'delete');
    const reply=work==='read'?(allowed?'読めた':'入り口で止まった'):(allowed?'名札を外せた':'名札を外す許しがない');
    return [['返事',reply]];
  },[{door:'walk',leaf:'read',work:'read'},{door:'shut',leaf:'read',work:'read'},
    {door:'walk',leaf:'write',work:'remove'},{door:'change',leaf:'read',work:'remove'}]);

const startLinks=()=>({front:0,spare:null,books:['収'],updated:false});
const links={
  prompt:'正面の札が指す台帳に、予備の札を付けます。予備の札から「穫」を書き足し、どちらの札からも「収穫」と読めることを記そう。そのあと正面だけ、新しい地図への札に差し替えてね。',
  controls:{link:'正面と同じ台帳に予備の札を付ける',append:'予備の札から「穫」を書き足す',replace:'正面の札を新しい地図に替える',reset:'札を付ける前に戻す'},
  start:startLinks,
  send(s,a){
    if(a==='reset')return {...startLinks(),note:'札を付ける前に戻しました。'};
    if(a==='link'&&s.spare===null)return {...s,spare:s.front,note:'予備の札を付けました。'};
    if(a==='append'&&s.spare!==null&&!s.updated){
      const books=s.books.map((book,i)=>i===s.spare?book+'穫':book);
      return {...s,books,updated:true,note:'予備の札から「穫」を書き足しました。'};
    }
    if(a==='replace'&&s.front===0)return {...s,front:1,books:[s.books[0],'新しい地図'],note:'正面の札だけ差し替えました。'};
    return {...s,note:'札が指す台帳と、すでに書き足した文字を確かめましょう。'};
  },
  read:s=>[['正面の札',s.books[s.front]],['予備の札',s.books[s.spare]??'まだ付けていない']],
  checks:{'両方の札から追記が読める':s=>s.updated&&s.front===s.spare,
    '片方の札を差し替えた':s=>s.updated&&s.spare===0&&s.front===1},
};
const publication=measurement('棚には「旧道」と書いた案内があり、次は「山道は開通」と伝えたい。下書きの途中で読む人と、仕上がってから読む人に、何が見えるか試そう。',
  [['plan','案内を作る場所',{direct:'棚に出したまま書く',complete:'机で仕上げてから棚に出す'}]],({plan})=>{
    const draft='山道';
    const complete=draft+'は開通';
    return [['途中で棚を見た人',plan==='direct'?draft:'旧道'],['最後に棚を見た人',complete]];
  },[{plan:'direct'},{plan:'complete'}]);

const pathConditions=changingConditions([permits,publication]);
const pathEvents=playEvents([map,links]);
const pathType=i=>i%2===0?pathEvents:pathConditions;
const pathIndex=i=>Math.floor(i/2);

const stock=['木の実','麦'];
const createRecord=()=>({name:'秋の荷',seal:'若葉',lines:[...stock],cursor:null,last:null});
const record={
  prompt:'台帳を開き、一行読んで現在の位置を記そう。本文を変えずに台帳の名前を「冬の荷」に替えて、印と次に読む位置がどうなるか確かめよう。',
  controls:{open:'台帳を開く',read:'次の一行を読む',rename:'名札を「冬の荷」に替える',reset:'台帳を開く前に戻す'},
  start:createRecord,
  send(s,a){
    if(a==='reset')return {...createRecord(),note:'最初の名札に戻しました。'};
    if(a==='open'&&s.cursor===null)return {...s,cursor:0,note:'台帳を開きました。'};
    if(a==='rename')return {...s,name:'冬の荷',note:'名札を替えました。'};
    if(a==='read'&&s.cursor!==null&&s.cursor<s.lines.length)return {...s,cursor:s.cursor+1,last:s.lines[s.cursor],note:'一行読みました。'};
    return {...s,note:'開いてから、まだ読んでいない行を読みましょう。'};
  },
  read:s=>[['台帳の名前',s.name],['台帳の印',s.seal],['次に読む位置',s.cursor===null?'まだ開いていない':['一行目','二行目','最後まで読んだ'][s.cursor]],
    ['本文',s.lines.join('、')],['読み取った行',s.last??'まだ読んでいない']],
  checks:{'一行目を読んだ':s=>s.cursor===1&&s.name==='秋の荷',
    '名を替えても同じ台帳を開いている':s=>s.name==='冬の荷'&&s.cursor===1},
};

const labels={read:'前の記録を読む',append:'続きを書き足す',write:'空の台帳にして書く',create:'同じ名がないときだけ作る'};
function open(mode,before){
  if(mode==='create'&&before!==null)return {ok:false,lines:before};
  return {ok:true,lines:mode==='write'||mode==='create'?[]:[...before??[]]};
}
const show=lines=>lines.join('、')||'空';
const modes=measurement('台帳には木の実と麦の記録があります。四つの開き方を順に試そう。書けるときは蜂蜜を記し、開いた直後と記した後の本文を見てね。',
  [['mode','開き方',labels]],({mode})=>{
    const opened=open(mode,stock);
    if(!opened.ok)return [['返事','同じ名があるので作れない'],['本文',show(opened.lines)]];
    const written=mode==='read'?opened.lines:[...opened.lines,'蜂蜜'];
    return [['開いた直後の本文',show(opened.lines)],['書いた後の本文',show(written)]];
  },Object.keys(labels).map(mode=>({mode})));

const writing={
  prompt:'名札を替え、最初の行を読んで記そう。次に蜂蜜を書き足して三つの記録を確認し、最後に最初から書き直して薪だけを書いてみよう。',
  controls:{rename:'冬の荷の名札に替える',read:'最初の行を読む',append:'蜂蜜を書き足す',replace:'本文を最初から書き直し、薪と記す',reset:'台帳を替える前に戻す'},
  start:createRecord,
  send(s,a){
    if(a==='reset')return {...createRecord(),note:'最初の台帳に戻しました。'};
    if(a==='rename')return {...s,name:'冬の荷',note:'名札を替えました。'};
    if(a==='read')return {...s,last:s.lines[0],note:'一行目を読みました。'};
    const mode=a==='append'?'append':'write';
    const {lines}=open(mode,s.lines);
    return {...s,lines:[...lines,a==='append'?'蜂蜜':'薪'],note:a==='append'?'蜂蜜を書き足しました。':'前の本文を消し、薪と書きました。'};
  },
  read:s=>[['台帳の名前',s.name],['本文',show(s.lines)],['読み取った行',s.last??'まだ読んでいない']],
  checks:{'名札を替えて一行を読んだ':s=>s.name==='冬の荷'&&s.last===stock[0],
    '書き足すと三つになる':s=>s.lines.join('、')==='木の実、麦、蜂蜜','書き直すと薪だけが残る':s=>s.lines.length===1&&s.lines[0]==='薪'},
};
const jobs=measurement('前の記録を読む、続きを一つ足す、同名がない場合だけ報告を作る。仕事ごとに開き方を選び、終えたら閉じよう。',
  [['job','頼まれた仕事',{read:'前の台帳を読む',append:'前の台帳に蜂蜜を足す',new:'日ごとの報告を新しく作る'}],['mode','開き方',labels]],({job,mode})=>{
    const opened=open(mode,job==='new'?null:stock);
    if(!opened.ok)return [['返事','同じ名があり開けなかった']];
    if(job==='new'&&mode==='read')return [['返事','読む報告がない']];
    const lines=job==='read'||mode==='read'?opened.lines:[...opened.lines,job==='new'?'今日の報告':'蜂蜜'];
    const matched={read:'本文を変えずに閉じた',append:'前の記録を残して書き足し、閉じた',new:'新しい報告を作り、閉じた'};
    const expected={read:'read',append:'append',new:'create'}[job];
    const warning=job==='new'?'この開き方は同じ名があったときに新規作成を拒めない':mode==='read'?'書き足せない':mode==='write'?'前の記録を失った':'読むだけなら書き足せるように開く必要はない';
    return [['返事',mode===expected?matched[job]:warning],['閉じたときの本文',show(lines)]];
  },[{job:'read',mode:'read'},{job:'append',mode:'append'},{job:'new',mode:'create'}]);

const recordConditions=changingConditions([modes,jobs]);
const recordEvents=playEvents([record,writing]);
const recordType=i=>i%2===0?recordEvents:recordConditions;
const recordIndex=i=>Math.floor(i/2);
export const workshopLedgerRecords={
  'workshop-find-the-file-behind-the-shared-path':{
    prompts:[map.prompt,permits.prompt,links.prompt,publication.prompt],
    start:i=>pathType(i).start(pathIndex(i)),
    controls:i=>pathType(i).controls(pathIndex(i)),
    apply:(s,a,i)=>pathType(i).apply(s,a,pathIndex(i)),
    view:(s,i)=>pathType(i).view(s,pathIndex(i)),
    complete:(i,s)=>pathType(i).complete(pathIndex(i),s),
    pending:(i,s)=>pathType(i).pending(pathIndex(i),s),
  },
  'workshop-read-the-ledger-with-the-right-mode':{
    prompts:[record.prompt,modes.prompt,writing.prompt,jobs.prompt],
    start:i=>recordType(i).start(recordIndex(i)),
    controls:i=>recordType(i).controls(recordIndex(i)),
    apply:(s,a,i)=>recordType(i).apply(s,a,recordIndex(i)),
    view:(s,i)=>recordType(i).view(s,recordIndex(i)),
    complete:(i,s)=>recordType(i).complete(recordIndex(i),s),
    pending:(i,s)=>recordType(i).pending(recordIndex(i),s),
  },
};
