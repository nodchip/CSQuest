import {changingConditions,measurement} from './workshop-measurements.js';
import {workshopCanvasPicture} from './workshop-observation-charts-experiments.js';

const visits=[
  {area:'ridge',ok:true},
  {area:'river',ok:true},
  {area:'river',ok:false},
  {area:'river',ok:true},
  {area:'town',ok:true},
  {area:'town',ok:true},
];
const shareDetails=measurement('道案内を使う様子を見て、係は気づいたことを帳面に書きました。広間に出す帳面と、困ったときだけ開く控えを分けて、誰に見えるか確かめよう。',
  [['document','持っていく記録',{raw:'旅人の印と、歩き方を記した帳面',links:'印をどの人が使ったか書いた控え',group:'旅人が道を見つけた人数のまとめ'}],
   ['recipient','この記録を開く場所',{desk:'担当だけの引き出し',hall:'広間の机'}]],({document,recipient})=>{
    const published=recipient==='hall';
    const relates=document==='group'?'個々の旅人と結ぶ欄はつけていない':document==='raw'?'地区と歩いた時刻を記した詳しい記録':'旅人の印と本人を結ぶ控え';
    return [['その場所で読めるもの',relates],['そのまま置けるか',published&&document!=='group'?'担当の引き出しに戻す':'今の範囲で扱える']];
  },[{document:'raw',recipient:'desk'},{document:'raw',recipient:'hall'},{document:'links',recipient:'hall'},{document:'group',recipient:'hall'}]);
const totalsForVisits=measurement('広間に道案内の結果を載せます。地域を分けることと、旅人の名が推測できるほど小さいまとまりを出すことは違います。集め方を変えよう。',
  [['scope','どの幅でまとめるか',{regions:'地区別の数を一人でも載せる',broad:'すべての地域を合わせる',small:'参加者の少ない地区を近い地区と合わせる'}]],({scope})=>{
    const groups=new Map();
    for(const row of visits){
      const key=scope==='broad'?'全体':scope==='small'&&row.area==='ridge'?'river':row.area;
      if(!groups.has(key))groups.set(key,[]);
      groups.get(key).push(row);
    }
    const labels={ridge:'尾根',river:scope==='small'?'尾根・水辺':'水辺',town:'町'};
    const summary=[...groups].map(([k,rows])=>(labels[k]??k)+' '+rows.filter(v=>v.ok).length+'／'+rows.length).join('、');
    return [['道を選べた人',summary],['一人だけのまとまり',Array.from(groups.values()).filter(v=>v.length===1).length]];
  },[{scope:'regions'},{scope:'broad'},{scope:'small'}]);

const boardNames={plain:'東門と西門の名だけ書いた札',direct:'西門は閉鎖、東門へと書いた札'};
const directionOptions={west:'西門へ行く',east:'東門へ回る'};
function readRoute({board,direction,day}){
  const blocked=day==='east'?'east':'west';
  const advice=board==='direct'?(blocked==='west'?'西門は閉鎖。東門へ。':'東門は閉鎖。西門へ。'):'西門・東門';
  return [['札に見える案内',advice],['選んだ門で起きたこと',direction===blocked?'閉まっていて引き返した':'案内の門を通れた']];
}
function routeSketch({board,day}){
  const shut=day==='east';
  return workshopCanvasPicture('町の門までの道を紙に描いた案内',ctx=>{
    ctx.strokeStyle='#557662';ctx.lineWidth=4;ctx.beginPath();
    ctx.moveTo(160,145);ctx.lineTo(85,84);ctx.moveTo(160,145);ctx.lineTo(232,84);ctx.stroke();
    for(const [i,x] of [85,232].entries()){
      ctx.fillStyle='#956343';ctx.fillRect(x-28,45,56,39);
      if(board==='direct'&&(i===1)===shut){
        ctx.strokeStyle='#fff3be';ctx.beginPath();ctx.moveTo(x-14,53);ctx.lineTo(x+14,76);ctx.moveTo(x+14,53);ctx.lineTo(x-14,76);ctx.stroke();
      }
      ctx.fillStyle='#2e5442';ctx.font='17px serif';ctx.fillText(i===0?'西門':'東門',x-18,111);
    }
  });
}
const followPaper=measurement('西門が閉まった日に、門の名前しか書いていない札と、東門へ回るように書いた札を置きます。実際に行き先を替えて、どこへ入れるか試そう。',
  [['board','入口に置く紙',boardNames],['direction','旅人が向かう門',directionOptions]],values=>readRoute({...values,day:'west'}),
  [{board:'plain',direction:'west'},{board:'plain',direction:'east'},{board:'direct',direction:'west'},{board:'direct',direction:'east'}],
  values=>routeSketch({...values,day:'west'}));
const swapProof=measurement('別の日には、東門が閉まります。札の文を換えて同じ試みをしよう。紙の文で確認できたことと、離れた町へ更新が届くかも区別します。',
  [['day','閉まった門',{west:'西門',east:'東門'}],['direction','旅人が向かう門',directionOptions]],({day,direction})=>{
    return [...readRoute({board:'direct',direction,day}),['試せたこと','目の前の札で道を選べたか。別の町に届くかは調べていない']];
  },[{day:'west',direction:'west'},{day:'west',direction:'east'},{day:'east',direction:'east'},{day:'east',direction:'west'}],
  values=>routeSketch({...values,board:'direct'}));

const ideas={one:'きれいな一枚の案内',views:'入口からいくつかの札へ進む模型',working:'便が途切れてまた届くところまで動く模型'};
const prototype=measurement('道を探す順、札の見た目、道の知らせが届かなかったときの返事を別々に見ます。机に置く模型を替え、どれが動くか試そう。',
  [['model','机の上の模型',ideas],['check','起きたこと',{layout:'文字を見比べたい',page:'別の札に進みたい',offline:'知らせの便が途切れた'}]],({model,check})=>{
    const works=check==='layout'?model==='one':check==='page'?model==='views':model==='working';
    return [['模型で確かめられたか',works?'この模型で確かめられた':'この模型ではその動きを用意していない'],
      ['結果',!works?'別の模型を用意する':check==='layout'?'文字の大きさと並びが分かる':check==='page'?'入口から行き先の札へたどれた':'古い札と届いていない新しい札がある']];
  },[{model:'one',check:'layout'},{model:'one',check:'offline'},{model:'views',check:'page'},{model:'working',check:'offline'}]);
const keepLesson=measurement('試しに作った案内で、古い札を今日のものだと思った人がいました。札そのものを残すか、時刻の表示を直すため観察したことを残すか、次の係が読める範囲を比べよう。',
  [['record','次の係に渡すもの',{mock:'試しの札の写しだけ',diary:'古い札を今のものだと読んだ、という記録',whole:'同じ記録と、最後に確認した時刻を試せる新しい札'}]],({record})=>{
    return [['次の係が確かめられること',record==='mock'?'試した札は分かるが、どこで困ったか分からない':
      record==='diary'?'古い知らせの見え方を直す理由が分かった':'次の札で、最後に確かめた時刻を探せるか試せる']];
  },[{record:'mock'},{record:'diary'},{record:'whole'}]);

const tests=[
  {day:true,plain:true,lit:true},{day:true,plain:false,lit:true},{day:true,plain:true,lit:false},
  {day:false,plain:false,lit:false},{day:true,plain:true,lit:false},
];
const observeDesign=measurement('五人が閉まっている西門の前に来ました。二つの案内でどちらの門を選んだか、係が助けずに見て数えよう。',
  [['board','入口に置く紙',boardNames]],({board})=>{
    const helped=tests.filter(record=>board==='plain'?record.plain:record.day).length;
    return [['教えずに通れる門を選んだ人',helped+'／'+tests.length],['閉まった門を選んだ人',tests.length-helped]];
  },[{board:'plain'},{board:'direct'}],
  values=>routeSketch({...values,day:'west'}));
const repeatDesign=measurement('明るい時には読めた新しい札を、灯りを落として試した人がいます。文字を見やすくした札でも、同じ道を選べるか比べよう。',
  [['light','入口の明るさ',{day:'明るい',dark:'日が落ちて薄暗い'}],['type','札の文字',{usual:'初めに書いた文字',bold:'薄暗い所でも形の違いが大きい文字'}]],({light,type})=>{
    const reached=tests.filter(record=>type==='bold'||light==='day'?record.day:record.lit).length;
    return [['助けを借りずに通れる門を選んだ人',reached+'／'+tests.length],['次に確かめること',light==='dark'?'薄暗いときの読みやすさ':'薄暗いときにも同じ案内で迷わないか']];
  },[{light:'day',type:'usual'},{light:'dark',type:'usual'},{light:'dark',type:'bold'}]);

export const workshopPaperPrototypes={
  'workshop-keep-research-records-and-share-only-an-appropriate-summary':changingConditions([shareDetails,totalsForVisits]),
  'workshop-try-two-paper-notices-before-building-a-routing-tool':changingConditions([followPaper,swapProof]),
  'workshop-choose-what-to-build-and-discard-after-a-notice-prototype':changingConditions([prototype,keepLesson]),
  'workshop-repeat-a-route-sign-design-after-observing-its-use':changingConditions([observeDesign,repeatDesign]),
};
