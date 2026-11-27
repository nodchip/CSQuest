async page=>{
 const results=[];
 for(const width of [213,390,1200]){
  const context=await page.context().browser().newContext({viewport:{width,height:900}});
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
   const quest=p.getByRole('button',{name:/回る灯りが描く軌道を選ぶ/});
   const choice=index=>p.locator('[data-new-choice="'+index+'"]');
   const check=()=>p.locator('#new-check').click();
   const trial=async()=>{
    await p.locator('#observatory-orbit-lights-trial').click();
    if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('orbit exercise overflow');
   };
   const report=p.locator('#observatory-orbit-lights-trial-results');
   const mustShow=async phrase=>{
    if(!(await report.innerText()).includes(phrase))throw Error('result missing '+phrase+'; got '+await report.innerText());
   };
   const answer=async index=>{await choice(index).click();await trial();await check();};
   await resume();await open();await quest.click();
   stage='parametric paths';
   await answer(0);await mustShow('横は３まで、縦は２まで');
   if(!(await p.locator('#new-step').innerText()).includes('1 / 5'))throw Error('ellipse mistaken for circle');
   const canvas=report.locator('canvas');
   if(await canvas.getAttribute('aria-hidden')!=='true')throw Error('duplicated graphical content exposed');
   const drawn=await canvas.evaluate(el=>({
    sameScale:el.width-52===el.height-40,
    visible:el.getContext('2d').getImageData(0,0,el.width,el.height).data.some((r,i)=>i%4===0&&r===164),
   }));
   if(!drawn.sameScale||!drawn.visible)throw Error('equally scaled path missing');
   await mustShow('右端 (3, 0)、上端 (0, 2)');
   await choice(0).click();await choice(1).focus();await p.keyboard.press('Enter');await trial();await check();
   await answer(1);await mustShow('車輪の中心は 2π');
   await choice(1).click();await choice(2).click();await resume();
   if(await choice(2).getAttribute('aria-pressed')!=='true')throw Error('rolling path selection was not saved');
   await trial();await mustShow('中央 (π, 2)');await check();
   stage='polar coordinates';
   await answer(1);await mustShow('同じ方向の反対側');
   await choice(1).click();await choice(0).click();await trial();await mustShow('直交座標は (0, -2)');await check();
   await answer(2);await mustShow('最初の半径０と最後の半径 2π');
   await choice(2).click();await choice(1).click();await trial();await mustShow('を経て (2π, 0)');await check();
   await answer(1);await mustShow('平方の形に直します');
   await choice(1).click();await choice(2).focus();await p.keyboard.press('Space');await trial();
   await mustShow('中心は (0, 1)');await check();
   if(!(await p.locator('#success-dialog').innerText()).includes('極座標'))throw Error('lesson missing');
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
