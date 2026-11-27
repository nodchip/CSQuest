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
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs','garden-exhibit-sources','garden-display-controls','garden-subspace-paths','garden-nullspace-lights'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'garden',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const resume=async()=>{await p.reload();await p.locator('#continue').click();};
   const open=async()=>{
    await p.locator('#garden-open-quests').click();
    const group=p.getByRole('button',{name:/光の写り方を計算する/});
    for(let i=0;i<20;i++){
     if(await group.count()){await group.click();return;}
     await p.getByRole('button',{name:'次の種類 →'}).click();
    }
    throw Error('projection group missing');
   };
   const quest=p.getByRole('button',{name:/二本の光で目標の色に近づける/});
   const choice=index=>p.locator('[data-new-choice="'+index+'"]');
   const check=()=>p.locator('#new-check').click();
   const trial=()=>p.locator('#garden-projected-light-trial').click();
   const report=p.locator('#garden-projected-light-trial-results');
   const mustShow=async phrase=>{
    if(!(await report.innerText()).includes(phrase))throw Error('result missing '+phrase);
   };
   const answer=async index=>{await choice(index).click();await trial();await check();};
   await resume();await open();await quest.click();
   stage='orthogonal basis';
   await answer(0);await mustShow('u との内積は -1');
   if(!(await p.locator('#new-step').innerText()).includes('1 / 6'))throw Error('nonorthogonal direction accepted');
   await choice(0).click();await choice(1).focus();await p.keyboard.press('Space');await trial();
   await mustShow('u との内積は 0');await check();
   await answer(0);await mustShow('零なら、その矢印を長さ１にはできません');
   await choice(0).click();await answer(2);
   stage='projection';
   await choice(0).click();await resume();
   if(await choice(0).getAttribute('aria-pressed')!=='true')throw Error('coefficients not restored');
   await trial();await mustShow('点は (3, 2, 1)');await check();await answer(1);
   stage='normal equations and least squares';
   await answer(0);await mustShow('(-2, -2.5)');
   await choice(0).click();await choice(2).focus();await p.keyboard.press('Enter');await trial();
   await mustShow('(0, 0)');await check();
   await answer(1);await mustShow('二乗和は 3.5');
   if(!(await p.locator('#new-step').innerText()).includes('6 / 6'))throw Error('zero residual sum accepted');
   await choice(1).click();await choice(0).click();await trial();
   await mustShow('二乗和は 3 です');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('horizontal overflow');
   await check();
   if(!(await p.locator('#success-dialog').innerText()).includes('直交射影'))throw Error('lesson missing');
   stage='ending';
   await p.keyboard.press('Escape');await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await p.locator('#open-result').click();await p.locator('#finish').click();await resume();
   const art=p.locator('img[src$="result-garden-projected-light.webp"]');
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
