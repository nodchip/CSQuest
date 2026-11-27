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
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs','garden-exhibit-sources','garden-display-controls','garden-subspace-paths','garden-nullspace-lights','garden-projected-light','garden-compress-patterns','observatory-cloud-model','observatory-som-grid','observatory-lamp-counts','observatory-clock-waits','observatory-bell-conditions','observatory-lamp-averages','observatory-forecast-tools','observatory-wind-records','observatory-brightness-inference'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'observatory',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const resume=async()=>{await p.reload();await p.locator('#continue').click();};
   const open=async()=>{
    await p.locator('#observatory-open-quests').click();
    const group=p.getByRole('button',{name:/推定と区間を確かめる/});
    for(let i=0;i<20;i++){
     if(await group.count()){await group.click();return;}
     await p.getByRole('button',{name:'次の種類 →'}).click();
    }
    throw Error('curve fit group missing');
   };
   const quest=p.getByRole('button',{name:/水晶の明るさに曲線を合わせる/});
   const choice=index=>p.locator('[data-new-choice="'+index+'"]');
   const check=()=>p.locator('#new-check').click();
   const trial=async()=>{
    await p.locator('#observatory-curve-fit-trial').click();
    if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('probability expressions overflow');
   };
   const report=p.locator('#observatory-curve-fit-trial-results');
   const mustShow=async phrase=>{
    if(!(await report.innerText()).includes(phrase))throw Error('result missing '+phrase);
   };
   const answer=async index=>{await choice(index).click();await trial();await check();};
   await resume();await open();await quest.click();
   stage='normal equations and projection';
   await answer(2);await mustShow('別々の係数');
   if(!(await p.locator('#new-step').innerText()).includes('1 / 7'))throw Error('wrong likelihood accepted');
   await choice(2).click();await choice(1).focus();await p.keyboard.press('Enter');await trial();await check();
   await answer(1);await mustShow('(5, 10, 14)');
   await choice(1).click();await choice(0).click();await trial();await mustShow('(3, 2, 3, 6, 11)');await check();
   await choice(2).click();await trial();await mustShow('(0, 0, 0)');await mustShow('10から 24');await check();
   stage='maximum a posteriori';
   await answer(2);await mustShow('分散が小さいほど');
   await choice(2).click();await answer(0);
   await choice(1).click();await trial();await mustShow('(5, 2, 0.5)');await mustShow('最大事後の係数では 17');await check();
   await answer(2);
   stage='ordered curve fitting';
   for(const index of [0,1,2])await choice(index).click();
   await trial();await check();
   if(!(await p.locator('#new-step').innerText()).includes('7 / 7'))throw Error('wrong order accepted');
   for(const index of [0,1,2])await choice(index).click();
   await choice(1).click();await choice(0).click();await resume();
   if(await choice(1).getAttribute('aria-pressed')!=='true'||await choice(0).getAttribute('aria-pressed')!=='true')throw Error('partial order not restored');
   await choice(2).focus();await p.keyboard.press('Space');await trial();
   const comparison=report.getByRole('table',{name:'二つの当てはめの結果'});
   if(await comparison.getByRole('columnheader').count()!==3||await comparison.getByRole('rowheader').count()!==2)throw Error('fit table headings missing');
   await mustShow('最尤で 18、最大事後で 14.5');
   await check();
   if(!(await p.locator('#success-dialog').innerText()).includes('正規事前分布'))throw Error('lesson missing');
   stage='ending';
   await p.keyboard.press('Escape');await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await p.locator('#open-result').click();await p.locator('#finish').click();await resume();
   const art=p.locator('img[src$="result-observatory-curve-fit.webp"]');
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
