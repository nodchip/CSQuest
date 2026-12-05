async page=>{
 const results=[];
 for(const width of [390,1280]){
  const context=await page.context().browser().newContext({viewport:{width,height:width===390?844:800}});
  const p=await context.newPage(),errors=[];
  p.on('pageerror',error=>errors.push(String(error)));
  p.setDefaultTimeout(7500);
  let stage='open';
  try{
   await p.goto(new URL('./',page.url()).href);
   await p.evaluate(async()=>{
    const world=await import('./src/world-progress.js');
    const story=await import('./src/story-climax.js');
    const completed=[...world.storyRegions.flatMap(region=>world.worldRegionQuests[region].slice(0,2)),
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs',
     'workshop-debug-trace','workshop-debug-breakpoint','workshop-debug-repair','workshop-typed-lanterns'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'choices',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const resume=async()=>{await p.reload();await p.locator('#continue').click();};
   const open=async()=>{
    await p.locator('#workshop-open-quests').click();
    const group=p.getByRole('button',{name:/灯りの道具が扱える値をそろえる/});
    for(let i=0;i<40;i++){
     if(await group.count()){await group.click();return;}
     const next=p.getByRole('button',{name:'次の種類 →'});
     if(!await next.count())break;
     await next.click();
    }
    throw Error('lifecycle group missing');
   };
   const id="workshop-typing-time",lesson="Rustで静的に型を確認する例と、実行中に型エラーが発生するPythonの例を模型で比較します",trials=[[[["run"],"動かす前に調べる"],[["bench:late","run"],"最後まで進み、8個の灯りを用意した"],[["route:right","run"],"いま使った指示で止まった"],[["bench:early","run"],"分かれ道の指示に不整合があり動かせない"]],[[["run"],"数と文字は一緒に足せない"],[["values:numeric","run"],"8個を用意できる"],[["values:text","run"],"文字の「62」"]],[[["run"],"備考の札は入らない"],[["card:number","run"],"数として足せる"],[["rack:marked","card:text","run"],"札の印で数か区別してから足す"],[["rack:mixed","run"],"使うときに何の札か確かめてから足す"]],[[["run"],"動く前に、仕事札が見つからないと分かった"],[["bench:late","run"],"札の要らない道なので最後まで動いた"],[["route:right","run"],"仕事を頼んだ所で札が見つからなかった"]],[[["run"],"数の札が使える"],[["check:run","run"],"必要な8個に足りなかった"],[["orders:eight","run"],"必要な8個を作れた"]]];
   const act=action=>p.locator('[data-experiment-action="'+action+'"]');
   const quest=p.locator('[data-board-quest="'+id+'"]');
   const status=p.locator('#experiment-status');
   const next=p.locator('#experiment-next');
   const advance=p.locator('#new-check');
   await resume();await open();await quest.click();
   stage='compare conditions';
   await act('run').waitFor();
   if(await advance.count())throw Error('untried scene can advance');
   await next.locator('summary').focus();await p.keyboard.press('Space');
   if(await next.getAttribute('open')===null)throw Error('keyboard did not open the hint');
   const explanations=["全部を先に点検する台は、左を選んでも右の不備を先に見つけます","足し算には両方とも数として渡す必要があります","数だけを受け取る列に備考を入れると、数としての扱いを守れません","先に全部を点検する台は、どちらへ進む前にも無い札を見つけます","3も4も数なので、足し算の指示としては通ります"];
   for(const [i,comparisons] of trials.entries()){
    for(const [j,[actions,expected]] of comparisons.entries()){
     for(const action of actions){
      if(action==='run'){
       await act(action).focus();
       await p.keyboard.press('Space');
      }else await act(action).click();
     }
     if(!(await status.innerText()).includes(expected))throw Error('missing result '+expected);
     if(j===0&&await advance.count())throw Error('scene advanced after one trial');
     if(i===0&&j===0){
      if(await next.getAttribute('open')===null)throw Error('the hint closed during a trial');
      const remaining=await next.locator('li').allTextContents();
      await resume();await act('run').waitFor();
      if(!(await status.innerText()).includes(expected))throw Error('lost the saved trial');
      if(JSON.stringify(await next.locator('li').allTextContents())!==JSON.stringify(remaining))throw Error('lost the saved list of remaining trials');
     }
    }
    if(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth))throw Error('horizontal overflow');
    if(await next.count())throw Error('completed trials still listed');
    await advance.click();
    const reason=p.locator('#new-reason');
    await reason.waitFor();
    if(!(await reason.innerText()).includes(explanations[i]))throw Error('missing explanation: '+explanations[i]);
    await p.keyboard.press('Enter');
   }
   await p.locator('#success-dialog[open]').waitFor();
   if(!(await p.locator('#success-dialog').innerText()).includes(lesson))throw Error('lesson missing');
   stage='ending';
   await p.keyboard.press('Escape');await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await p.locator('#open-result').click();await p.locator('#finish').click();await resume();
   const art=p.locator('img[src$="result-workshop-typing-time.webp"]');
   await art.evaluate(img=>img.decode());
   if(!(await p.locator("#app").innerText()).includes("早く止めてくれる台でも、頼んだ灯りの数になったかは数える必要があったね。道の札と出来上がりの両方を確かめよう。"))throw Error("quest ending missing");
   if(await art.evaluate(img=>img.naturalWidth)<1000)throw Error('ending art missing');
   await p.locator('#new-back').click();await open();
   if(!(await quest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion missing');
   results.push({width,ok:errors.length===0,errors});
  }catch(error){results.push({width,ok:false,stage,error:String(error),errors});}
  finally{await context.close();}
 }
 return {ok:results.every(result=>result.ok),results};
}
