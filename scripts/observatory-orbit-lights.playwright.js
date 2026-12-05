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
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs','garden-exhibit-sources','garden-display-controls','garden-subspace-paths','garden-nullspace-lights','garden-projected-light','garden-compress-patterns','observatory-cloud-model','observatory-som-grid','observatory-lamp-counts','observatory-clock-waits','observatory-bell-conditions','observatory-lamp-averages','observatory-forecast-tools','observatory-wind-records','observatory-brightness-inference','observatory-curve-fit','observatory-pattern-summary','observatory-sample-plans','observatory-lamp-test','observatory-light-limits','observatory-pulse-rates','observatory-stream-integrals'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'observatory',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const resume=async()=>{await p.reload();await p.locator('#continue').click();};
   const open=async()=>{
    await p.locator('#observatory-open-quests').click();
    const group=p.getByRole('button',{name:/光の軌道と近似を調べる/});
    for(let i=0;i<20;i++){
     if(await group.count()){await group.click();return;}
     await p.getByRole('button',{name:'次の種類 →'}).click();
    }
    throw Error('orbit light group missing');
   };
   const id="observatory-orbit-lights",lesson="サイクロイド",trials=[
    [
     [["run"],"短い時間のあとに灯りが進んだ場所 （2.121、1.414）、一周にかかる時間 6.283"],
     [["gear:reverse","run"],"短い時間のあとに灯りが進んだ場所 （2.121、-1.414）、一周にかかる時間 6.283"],
     [["gear:fast","run"],"短い時間のあとに灯りが進んだ場所 （0、2）、一周にかかる時間 3.142"],
    ],
    [
     [["run"],"灯りの位置 （0、0）、車輪の真ん中が進んだ距離 0"],
     [["stop:half","run"],"灯りの位置 （3.142、2）"],
     [["stop:full","run"],"灯りの位置 （6.283、0）"],
    ],
    [
     [["run"],"灯りの位置 （0、2）"],
     [["side:against","run"],"灯りの位置 （0、-2）"],
     [["arrow:down","side:along","run"],"灯りの位置 （0、-2）"],
    ],
    [
     [["run"],"一周後の位置 （2、0）"],
     [["method:spread","run"],"四分の一周の位置 （0、1.571）、一周後の位置 （6.283、0）"],
    ],
    [
     [["run"],"灯りの位置 （1、1）、支点との距離 1.414、真上の1目盛り目との距離 1"],
     [["view:top","run"],"灯りの位置 （0、2）、支点との距離 2、真上の1目盛り目との距離 1"],
     [["view:left","run"],"灯りの位置 （-1、1）、支点との距離 1.414、真上の1目盛り目との距離 1"],
     [["view:rest","run"],"灯りの位置 （0、0）、支点との距離 0、真上の1目盛り目との距離 1"],
    ],
   ];
   let priorChart;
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
   const explanations=["輪の上の位置は同じ道筋をたどりますが、逆回しでは初めに下へ進みます","半周で灯りは車輪の一番上に来るので高さは2です","真上の針の手前に置くと、灯りは支点の下2目盛りです","距離を2に固定すると、一周後は向きも距離も最初と同じなので右の2目盛りへ戻ります","右斜め上、真上、左斜め上、水平で測ると、（0、1）からの距離はいずれも1目盛りです"];
   for(const [i,comparisons] of trials.entries()){
    for(const [j,[actions,expected]] of comparisons.entries()){
     for(const action of actions){
      if(action==='run'){
       await act(action).focus();
       await p.keyboard.press('Space');
      }else await act(action).click();
     }
     if(!(await status.innerText()).includes(expected))throw Error('missing result '+expected);
     if(i===trials.length-1){
      const graph=p.locator('#experiment-picture canvas');
      if(!await graph.count())throw Error('the result chart is missing');
      const drawing=await graph.evaluate(canvas=>canvas.toDataURL());
      if(j===0)priorChart=drawing;
      else if(drawing===priorChart)throw Error('the result marker did not move');
     }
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
   const art=p.locator('img[src$="result-observatory-orbit-lights.webp"]');
   await art.evaluate(img=>img.decode());
   if(await art.evaluate(img=>img.naturalWidth)<1000)throw Error('ending art missing');
   await p.locator('#new-back').click();await open();
   if(!(await quest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion missing');
   results.push({width,ok:errors.length===0,errors});
  }catch(error){results.push({width,ok:false,stage,error:String(error),errors});}
  finally{await context.close();}
 }
 return {ok:results.every(result=>result.ok),results};
}
