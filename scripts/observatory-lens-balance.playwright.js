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
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs','garden-exhibit-sources','garden-display-controls','garden-subspace-paths','garden-nullspace-lights','garden-projected-light','garden-compress-patterns','observatory-cloud-model','observatory-som-grid','observatory-lamp-counts','observatory-clock-waits','observatory-bell-conditions','observatory-lamp-averages','observatory-forecast-tools','observatory-wind-records','observatory-brightness-inference','observatory-curve-fit','observatory-pattern-summary','observatory-sample-plans','observatory-lamp-test','observatory-light-limits','observatory-pulse-rates','observatory-stream-integrals','observatory-orbit-lights','observatory-taylor-lamps','observatory-beam-gradient'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'observatory',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const resume=async()=>{await p.reload();await p.locator('#continue').click();};
   const open=async()=>{
    await p.locator('#observatory-open-quests').click();
    const group=p.getByRole('button',{name:/二つのつまみで光を整える/});
    for(let i=0;i<20;i++){
     if(await group.count()){await group.click();return;}
     await p.getByRole('button',{name:'次の種類 →'}).click();
    }
    throw Error('lens group missing');
   };
   const quest=p.getByRole('button',{name:/二つの腕でレンズの釣り合いを取る/});
   const choice=index=>p.locator('[data-new-choice="'+index+'"]');
   const check=()=>p.locator('#new-check').click();
   const trial=async()=>{
    await p.locator('#observatory-lens-balance-trial').click();
    if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('lens exercise overflow');
   };
   const report=p.locator('#observatory-lens-balance-trial-results');
   const mustShow=async phrase=>{
    if(!(await report.innerText()).includes(phrase))throw Error('result missing '+phrase+'; got '+await report.innerText());
   };
   const answer=async index=>{await choice(index).click();await trial();await check();};
   await resume();await open();await quest.click();
   stage='convexity, minima and descent';
   await answer(1);await mustShow('凸関数の値は直線以下');
   if(!(await p.locator('#new-step').innerText()).includes('1 / 6'))throw Error('inverse convexity advanced');
   await choice(1).click();await choice(0).focus();await p.keyboard.press('Enter');await trial();await check();
   await answer(0);await mustShow('−5/12');await mustShow('−8/3');
   await choice(0).click();await choice(1).click();await resume();
   if(await choice(1).getAttribute('aria-pressed')!=='true')throw Error('minimum was not saved');
   await trial();await check();
   await answer(1);await mustShow('誤差 4');await mustShow('誤差 36');
   const steps=report.getByRole('table',{name:'刻み幅と調整後の誤差'});
   if((await steps.getByRole('columnheader').allTextContents()).join(',')!=='歩数,幅 1/4,幅 3/4')throw Error('descent comparison headers missing');
   await mustShow('512.25');
   await choice(1).click();await answer(2);
   stage='constraints and boundary';
   await answer(0);await mustShow('許される方向 (1,−1)');
   await choice(0).click();await answer(1);
   await answer(2);await mustShow('費用は 24');await mustShow('72 と 36');
   await choice(2).click();await answer(0);
   await answer(1);await mustShow('範囲の端に最小点');
   await choice(1).click();await choice(2).focus();await p.keyboard.press('Space');await trial();
   await mustShow('端 (3,3) の費用は 27');await check();
   if(!(await p.locator('#success-dialog').innerText()).includes('未定乗数法'))throw Error('lesson missing');
   stage='ending';
   await p.keyboard.press('Escape');await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await p.locator('#open-result').click();await p.locator('#finish').click();await resume();
   const art=p.locator('img[src$="result-observatory-lens-balance.webp"]');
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
