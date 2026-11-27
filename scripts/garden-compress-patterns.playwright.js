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
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs','garden-exhibit-sources','garden-display-controls','garden-subspace-paths','garden-nullspace-lights','garden-projected-light'];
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
    throw Error('compression group missing');
   };
   const quest=p.getByRole('button',{name:/光の絵を少ない数字で残す/});
   const choice=index=>p.locator('[data-new-choice="'+index+'"]');
   const check=()=>p.locator('#new-check').click();
   const trial=()=>p.locator('#garden-compress-patterns-trial').click();
   const report=p.locator('#garden-compress-patterns-trial-results');
   const mustShow=async phrase=>{
    if(!(await report.innerText()).includes(phrase))throw Error('result missing '+phrase);
   };
   const answer=async index=>{await choice(index).click();await trial();await check();};
   await resume();await open();await quest.click();
   stage='singular directions';
   await answer(2);await mustShow('長さの二乗');
   if(!(await p.locator('#new-step').innerText()).includes('1 / 6'))throw Error('squared singular values accepted');
   await choice(2).click();await choice(1).focus();await p.keyboard.press('Space');await trial();
   await mustShow('(18, 0)、(0, 2)');await check();
   await choice(0).click();await trial();await mustShow('(3, 3, 0)');await check();
   stage='rank one';
   await answer(0);await mustShow('二乗和は 18');
   await choice(0).click();await choice(2).click();await resume();
   if(await choice(2).getAttribute('aria-pressed')!=='true')throw Error('retained direction not restored');
   await trial();await mustShow('二乗和は 2');await check();
   stage='centering and reconstruction';
   await choice(1).focus();await p.keyboard.press('Enter');await trial();
   await mustShow('共分散行列');await mustShow('固有値は６と０');await check();
   await answer(1);await mustShow('二乗和は 9');
   await choice(1).click();await answer(0);
   await answer(0);await mustShow('８枚のどれも 5');
   await choice(0).click();await answer(2);await mustShow('８枚のどれも 0');
   if(!(await p.locator('#new-step').innerText()).includes('6 / 6'))throw Error('using all three accepted under the storage budget');
   await choice(2).click();await choice(1).click();await trial();
   await mustShow('分散は 36、4、1');
   await mustShow('８枚のどれも 1');
   await mustShow('7・9・9.5 から 7・9・10');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('horizontal overflow');
   await check();
   if(!(await p.locator('#success-dialog').innerText()).includes('特異値分解'))throw Error('lesson missing');
   stage='ending';
   await p.keyboard.press('Escape');await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await p.locator('#open-result').click();await p.locator('#finish').click();await resume();
   const art=p.locator('img[src$="result-garden-compress-patterns.webp"]');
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
