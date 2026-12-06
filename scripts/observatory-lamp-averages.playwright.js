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
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs','garden-exhibit-sources','garden-display-controls','garden-subspace-paths','garden-nullspace-lights','garden-projected-light','garden-compress-patterns','observatory-cloud-model','observatory-som-grid','observatory-lamp-counts','observatory-clock-waits','observatory-bell-conditions'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'observatory',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const resume=async()=>{await p.reload();await p.locator('#continue').click();};
   const open=async()=>{
    await p.locator('#observatory-open-quests').click();
    const group=p.getByRole('button',{name:/鐘の時刻と観測のばらつきを調べる/});
    for(let i=0;i<20;i++){
     if(await group.count()){await group.click();return;}
     await p.getByRole('button',{name:'次の種類 →'}).click();
    }
    throw Error('average group missing');
   };
   const quest=p.getByRole('button',{name:/灯りを何度も試して平均を比べる/});
   const choice=index=>p.locator('[data-new-choice="'+index+'"]');
   const reasons=["約38％、79％、97％","平均も0か1","0.0625へ半分","広がりを1","23.5と40.5を境"];
   let reviewed=0;
   const check=async()=>{
    await p.locator('#new-check').click();
    const reason=p.locator('#new-reason');
    if(!await reason.isVisible())return;
    const text=await reason.innerText();
    if(!text.includes(reasons[reviewed]))throw Error('missing explanation '+reasons[reviewed]+': '+text);
    reviewed++;
    await p.keyboard.press('Enter');
   };
   const trial=async()=>{
    await p.locator('#observatory-lamp-averages-trial').click();
    if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('probability expressions overflow');
   };
   const report=p.locator('#observatory-lamp-averages-trial-results');
   const mustShow=async phrase=>{
    if(!(await report.innerText()).includes(phrase))throw Error('result missing '+phrase);
   };
   const answer=async index=>{await choice(index).click();await trial();await check();};
   await resume();await open();await quest.click();
   stage='law of large numbers';
   await answer(2);await mustShow('ぴったり 0.5');
   await mustShow("一定の幅に入ること");
   if(!(await p.locator('#new-step').innerText()).includes('1 / 5'))throw Error('exact-average mistake accepted');
   await choice(2).click();await choice(1).focus();await p.keyboard.press('Space');await trial();
   const exact=p.locator('.task-columns').getByRole('table',{name:'同じ範囲に平均が入る確率'});
   if(await exact.getByRole('columnheader').count()!==2||await exact.getByRole('rowheader').count()!==3)throw Error('probability table headings missing');
   await mustShow('37.50％、78.99％、96.72％');await check();
   await answer(1);await mustShow('すべて0か、すべて1');
   await choice(1).click();await answer(0);
   await choice(2).click();await resume();
   if(await choice(2).getAttribute('aria-pressed')!=='true')throw Error('variance choice not restored');
   await trial();await mustShow('0.125、64回では 0.0625');await check();
   stage='central limit theorem';
   await answer(1);await mustShow('0のまわりに集まります');
   await choice(1).click();await choice(0).click();await trial();
   const standardized=p.locator('.task-columns').getByRole('table',{name:/標準化した平均/});
   if(await standardized.getByRole('rowheader').count()!==4)throw Error('normal comparison row missing');
   await mustShow('68.27％');await check();
   await answer(2);await mustShow('有限回の二項分布');
   await choice(2).click();await choice(1).focus();await p.keyboard.press('Space');await trial();
   await mustShow('3.28％');await mustShow('4.55％');await mustShow('3.36％');
   await check();
   if(reviewed!==reasons.length)throw Error('missing solution reviews');
   await p.locator('#success-dialog[open]').waitFor();
   if(!(await p.locator('#success-dialog').innerText()).includes('中心極限定理'))throw Error('lesson missing');
   stage='ending';
   await p.keyboard.press('Escape');await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await p.locator('#open-result').click();await p.locator('#finish').click();await resume();
   const art=p.locator('img[src$="result-observatory-lamp-averages.webp"]');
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
