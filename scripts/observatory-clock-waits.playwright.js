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
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs','garden-exhibit-sources','garden-display-controls','garden-subspace-paths','garden-nullspace-lights','garden-projected-light','garden-compress-patterns','observatory-cloud-model','observatory-som-grid','observatory-lamp-counts'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'observatory',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const resume=async()=>{await p.reload();await p.locator('#continue').click();};
   const open=async()=>{
    await p.locator('#observatory-open-quests').click();
    const group=p.getByRole('button',{name:/灯りの回数と待ち時間を調べる/});
    for(let i=0;i<20;i++){
     if(await group.count()){await group.click();return;}
     await p.getByRole('button',{name:'次の種類 →'}).click();
    }
    throw Error('clock group missing');
   };
   const quest=p.getByRole('button',{name:/時計の待ち時間を調べる/});
   const choice=index=>p.locator('[data-new-choice="'+index+'"]');
   const check=()=>p.locator('#new-check').click();
   const trial=()=>p.locator('#observatory-clock-waits-trial').click();
   const report=p.locator('#observatory-clock-waits-trial-results');
   const mustShow=async phrase=>{
    if(!(await report.innerText()).includes(phrase))throw Error('result missing '+phrase);
   };
   const answer=async index=>{await choice(index).click();await trial();await check();};
   await resume();await open();await quest.click();
   stage='continuous distributions';
   await answer(2);await mustShow('値が均等に出るという意味には');
   if(!(await p.locator('#new-step').innerText()).includes('1 / 7'))throw Error('incorrect distributions accepted');
   await choice(2).click();await choice(1).focus();await p.keyboard.press('Enter');await trial();await check();
   await answer(1);await mustShow('４刻以下の全体です');
   await choice(1).click();await choice(0).click();await resume();
   if(await choice(0).getAttribute('aria-pressed')!=='true')throw Error('cumulative probability selection not restored');
   await trial();await mustShow('５刻で 3/4');
   const canvas=report.locator('canvas');
   if(await canvas.getAttribute('aria-hidden')!=='true')throw Error('chart duplicates its text alternative');
   if(!await canvas.evaluate(element=>element.getContext('2d').getImageData(0,0,element.width,element.height).data.some((value,index)=>index%4===2&&value===165)))throw Error('cumulative curve missing');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('cumulative chart overflows');
   await check();
   await choice(2).click();await trial();await mustShow('差の 0.25');await check();
   await choice(1).click();await trial();await mustShow('F(0) は 0.5');await check();
   stage='expectation and variance';
   await answer(0);
   await answer(1);await mustShow('3/16');
   await choice(1).click();await answer(2);
   await choice(1).focus();await p.keyboard.press('Space');await trial();
   await mustShow('52/3');await mustShow('分散は約 1.333');
   await check();
   if(!(await p.locator('#success-dialog').innerText()).includes('累積分布関数'))throw Error('lesson missing');
   stage='ending';
   await p.keyboard.press('Escape');await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await p.locator('#open-result').click();await p.locator('#finish').click();await resume();
   const art=p.locator('img[src$="result-observatory-clock-waits.webp"]');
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
