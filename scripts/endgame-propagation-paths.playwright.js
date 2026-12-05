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
     'tower-name-lab','tower-queue-lab','tower-dnsexpiry-short','tower-dnsexpiry-long'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'sky',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const click=selector=>p.locator(selector).click({timeout:8000});
   const resume=async()=>{await p.reload();await click('#continue');};
   const open=async()=>{
    await click('#sky-open-quests');
    for(let i=0;i<20;i++){
     const group=p.getByRole('button',{name:/宛先と経路を調べる/});
     if(await group.count()){await group.click();return;}
     const next=p.getByRole('button',{name:'次の種類 →'});
     if(!await next.count())break;
     await next.click();
    }
    throw Error('propagation group missing');
   };
   const id="tower-propagation-paths",lesson="可視光",trials=[
    [
     [["run"],"空を通る時間の下限 239目盛り"],
     [["legs:4","run"],"空を通る時間の下限 477目盛り"],
     [["orbit:low","run"],"空を通る時間の下限 8目盛り"],
    ],
    [
     [["run"],"487目盛り、刻限に間に合うか 間に合わない"],
     [["orbit:low","run"],"18目盛り、刻限に間に合うか 間に合う"],
     [["wait:110","run"],"118目盛り、刻限に間に合うか 間に合わない"],
    ],
    [
     [["run"],"選んだ塔 見える、知らせ 届いた"],
     [["when:second","run"],"山に遮られて届かなかった"],
     [["target:white","run"],"選んだ塔 見える、知らせ 届いた"],
    ],
    [
     [["run"],"目盛り -80、知らせ 読めた"],
     [["path:blocked","run"],"目盛り -102、知らせ 弱くて読めない"],
     [["path:reflected","run"],"目盛り -85、知らせ 読めた"],
    ],
    [
     [["run"],"目盛り 0.04、知らせ 読めた"],
     [["path:blocked","run"],"目盛り 0、知らせ 弱くて読めない"],
     [["path:reflected","run"],"目盛り 0.02、知らせ 読めた"],
    ],
    [
     [["run"],"目盛り -80、知らせ 読めた"],
     [["path:blocked","run"],"目盛り -102、知らせ 弱くて読めない"],
     [["path:reflected","run"],"目盛り -85、知らせ 読めた"],
     [["kind:visible","path:clear","run"],"目盛り 0.04、知らせ 読めた"],
     [["path:blocked","run"],"目盛り 0、知らせ 弱くて読めない"],
     [["path:reflected","run"],"目盛り 0.02、知らせ 読めた"],
    ],
   ];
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
   const explanations=["遠い塔は片道の上り下りで71,572目盛り通り、戻りも合わせると143,144目盛りです","待ちが10なら近い塔は約18で間に合い、遠い塔は約487で間に合いません","最初は青い塔に送れますが、東の峰を過ぎると青い塔は山に隠れます","遮るものがなければ−80で読めますが、板で塞ぐと−102まで弱まり、読めません","ついたての後ろでは直接の灯りが0になって読めません","この試しでは人や荷の代わりの板で道をふさぐと、どちらの合図も読み取れる強さを下回ります"];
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
   await p.keyboard.press('Escape');
   await p.waitForFunction(()=>document.activeElement.id==='open-result',null,{timeout:3000});
   await click('#open-result');
   await click('#finish');
   await resume();
   const art=p.locator('img[src$="result-tower-propagation-paths.webp"]');
   await art.evaluate(img=>img.decode());
   if(await art.evaluate(img=>img.naturalWidth)<1000)throw Error('result art did not load');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('horizontal overflow');
   await click('#new-back');
   await open();
   if(!(await quest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion missing');
   results.push({width,ok:errors.length===0,errors});
  }catch(error){results.push({width,ok:false,stage,error:String(error),errors});}
  finally{await context.close();}
 }
 return {ok:results.every(result=>result.ok),results};
}
