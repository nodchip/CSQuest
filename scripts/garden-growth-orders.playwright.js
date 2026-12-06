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
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs','garden-exhibit-sources','garden-display-controls','garden-subspace-paths','garden-nullspace-lights','garden-projected-light','garden-compress-patterns','garden-bend-path','garden-mirror-directions','garden-delivery-ledger','garden-flower-routes','garden-infinite-patterns','garden-trellis-recurrences','garden-tile-proofs','garden-feast-counts','garden-notice-logic','garden-loan-logic','garden-path-graphs'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'garden',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const resume=async()=>{await p.reload();await p.locator('#continue').click();};
   const open=async()=>{
    await p.locator('#garden-open-quests').click();
    const group=p.getByRole('button',{name:/道のつながりと調べる手間を比べる/});
    for(let i=0;i<20;i++){
     if(await group.count()){await group.click();return;}
     await p.getByRole('button',{name:'次の種類 →'}).click();
    }
    throw Error('growth order group missing');
   };
   const quest=p.getByRole('button',{name:/花の札が増えたときの手間を比べる/});
   const choice=index=>p.locator('[data-new-choice="'+index+'"]');
   const reasons=["準備は一度だけ","2n+1は正","一つの次数","6/n以下","n=128で1を下回り","最良や最悪"];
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
    await p.locator('#garden-growth-orders-trial').click();
    if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('growth order overflow '+await p.locator('#new-step').innerText());
   };
   const report=p.locator('#garden-growth-orders-trial-results');
   const mustShow=async phrase=>{
    if(!(await report.innerText()).includes(phrase))throw Error('result missing '+phrase);
   };
   const answer=async index=>{await choice(index).click();await trial();};
   await resume();await open();await quest.click();
   stage='exact work and certificates';
   await answer(2);await check();await mustShow('札の確認と準備');
   await mustShow("左の札を各2回");
   if(!(await p.locator('#new-step').innerText()).includes('1 / 6'))throw Error('leading term accepted as exact');
   await choice(2).click();await answer(1);await mustShow('17 回');await check();
   await answer(1);await mustShow('上界を超えます');await check();
   if(!(await p.locator('#new-step').innerText()).includes('2 / 6'))throw Error('failed threshold accepted');
   await choice(1).click();await choice(0).focus();await p.keyboard.press('Space');await resume();
   if(await choice(0).getAttribute('aria-pressed')!=='true')throw Error('bound selection not saved');
   await trial();await mustShow('2/3 + 1/9');await check();
   await answer(2);await mustShow('上と下を押さえます');await check();
   await answer(1);await mustShow('どんな正の c');await check();
   await choice(1).click();await answer(0);await mustShow('O(n³)');await check();
   stage='crossover and cases';
   await answer(1);await mustShow('o(n²)');
   const comparison=p.locator('.task-columns').getByRole('table',{name:'二つの棚の回数'});
   if((await comparison.getByRole('rowheader').allTextContents()).join(',')!=='16,64,128,256')throw Error('work samples missing');
   await check();
   await answer(0);await mustShow('O は関数の上界');await check();
   await choice(0).click();await answer(2);await mustShow('最悪の場合は Θ(n)');await check();
   if(reviewed!==reasons.length)throw Error('missing solution reviews');
   await p.locator('#success-dialog[open]').waitFor();
   if(!(await p.locator('#success-dialog').innerText()).includes('オーダー記法'))throw Error('lesson missing');
   stage='ending';
   await p.keyboard.press('Escape');await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await p.locator('#open-result').click();await p.locator('#finish').click();await resume();
   const art=p.locator('img[src$="result-garden-growth-orders.webp"]');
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
