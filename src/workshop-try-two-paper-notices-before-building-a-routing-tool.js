function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}

export const rapidPaperRoutePrototype={
 observe:step(["入口で選ぶときに必要な閉鎖と行き先を調べ、紙の二案でどちらへ向かうか試してもらう","最初に丈夫な端末を作り、紙の札の情報は変えない","工房の好む色を先に決め、旅人が道を選ぶ場面は見ない"],0,["利用者の目的と選ぶ場所を確かめ、短時間で変えられる模型から重要な疑問を試します。","端末の製作の前に、必要な情報を見つけられるか見ます。","色の好みだけでは道を選べるか分かりません。"],{caption:"門で道を探す際の困りごと",columns:["記録","見たいこと"],rows:[["旅人の話","荷を持ったまま、入口でどちらへ回ればよいか判断したい"],["今の札","東門と西門の印があり、通行できる方が書いていない"],["紙の試作","『西門は閉鎖。東門へ』と記した案をすぐ並べられる"]]}),
 review:step(["紙で分かったので、実際の通信や画面も最終的に同じように動くと決める","完成品として見せられるまで、使う人の反応は聞かない","文や位置を短時間で変えて試し、通信の動きは別の段階の試作品で調べる"],2,["紙で再現していない動作は調べられません。","早い段階で反応を確かめてから作る部分を決めます。","低忠実度の試作は、必要な部分だけを早く作り変え、文や配置の仮説を確かめる手段です。"],{caption:"紙で調べられること",columns:["疑問","すぐ試せる方法"],rows:[["札の文","紙に書き、旅人から行き先を聞く"],["情報の並び","札を置く順と位置を変える"],["通信が切れた時","模型の紙だけでは実際の処理を確認できない"]]}),
};
import {drawNoticeLogicTable} from './garden-notice-logic.js';

export function drawPaperRouteTrial(container,plot){
 drawNoticeLogicTable(container,plot);

 const figure=document.createElement('figure');
 figure.className='garden-output-example';
 const title=document.createElement('figcaption');
 title.textContent='紙の試作。西門が閉じている日、向かう門を選びます。';
 const status=document.createElement('p');
 status.setAttribute('role','status');
 const controls=document.createElement('div');
 controls.className='actions';
 const routes=document.createElement('div');
 routes.className='actions';

 const routeNames=['西門','東門'];
 const destinations=routeNames.map((name,i)=>{
  const button=document.createElement('button');
  button.type='button';
  button.textContent=name;
  button.addEventListener('click',()=>{
   status.textContent=i===0?'西門は閉鎖中でした。東門へは迂回できます。':'東門から入れました。';
  });
  routes.append(button);
  return button;
 });
 const trialButtons=[];
 for(const [index,text] of ['門の名前だけの札','閉鎖と迂回先を記した札'].entries()){
  const button=document.createElement('button');
  button.type='button';
  button.textContent=text;
  button.setAttribute('aria-pressed',String(index===0));
  button.addEventListener('click',()=>{
   destinations[0].textContent=index?'西門（閉鎖中）':'西門';
   destinations[1].textContent=index?'東門（迂回先）':'東門';
   status.textContent=index?'閉鎖と迂回先を記した札に変えました。':'門の名前だけの札に変えました。';
   trialButtons.forEach((item,i)=>item.setAttribute('aria-pressed',String(i===index)));
  });
  trialButtons.push(button);
  controls.append(button);
 }
 figure.append(title,controls,routes,status);
 container.append(figure);
}
