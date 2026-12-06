async page=>{
 const results=[];
 for(const width of [390,1280]){
  const context=await page.context().browser().newContext({viewport:{width,height:width===1280?800:844}});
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
     'data-filter','data-join','valley-database-pipeline','valley-record-lifecycle','valley-ledger-benefits','valley-cloud-ledgers','valley-stream-ledger','valley-remote-queries','valley-agreed-ledgers','valley-private-counter','valley-record-protection','valley-restore-audit','valley-safe-summary','valley-custody-agreement','valley-collection-effects','valley-harvest-reports','valley-harvest-exploration','valley-analysis-methods','valley-data-acquisition','valley-analysis-pilot','valley-archive-storage','valley-partitioned-storage','valley-graph-supplies'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'valley',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const resume=async()=>{await p.reload();await p.locator('#continue').click();};
   const open=async()=>{
    await p.locator('#valley-open-quests').click();
    const group=p.getByRole('button',{name:/記録の形と参照を決める/});
    for(let i=0;i<20;i++){
     if(await group.count()){await group.click();return;}
     const next=p.getByRole('button',{name:'次の種類 →'});
     if(!await next.count())break;
     await next.click();
    }
    throw Error('lifecycle group missing');
   };
   const quest=p.getByRole('button',{name:/薬草の計算表を縦と横に写す/});
   const choice=index=>p.locator('[data-new-choice="'+index+'"]');
   const reasons=["5×2＝10","7束の行の14と28","6＋12＋14＝32","小計の範囲だけを足し"];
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
    await p.locator('#valley-spreadsheet-supplies-trial').click();
    if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('ledger benefits table overflow');
   };
   const report=p.locator('#valley-spreadsheet-supplies-trial-results');
   const mustShow=async phrase=>{
    if(!(await report.innerText()).includes(phrase))throw Error('result missing '+phrase);
   };
   const answer=async indices=>{for(const index of indices)await choice(index).click();await trial();};
   await resume();await open();
   if((await quest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('quest was already complete');
   await quest.click();
   stage='compare spreadsheet references and recomputation';
   await answer([0]);await mustShow('二行目の量は10');await check();
   await answer([0]);await mustShow('束数の行と係数の列');await check();
   await mustShow("最初の3束を読みます");
   if(!(await p.locator('#new-step').innerText()).includes('2 / 4'))throw Error('fully locked references accepted');
   await choice(0).click();await choice(1).focus();await p.keyboard.press('Space');await resume();
   if(await choice(1).getAttribute('aria-pressed')!=='true')throw Error('reference choice not saved');
   await trial();await mustShow('混合参照');
   if(await p.locator('.task-columns').getByRole('table',{name:'二つの係数で量を計算する'}).getByRole('rowheader').count()!==4)throw Error('calculation results missing');
   await check();await answer([2]);await mustShow('64');await check();
   await answer([1]);await mustShow('同じセルへ戻らない');await check();
   if(reviewed!==reasons.length)throw Error('missing solution reviews');
   await p.locator('#success-dialog[open]').waitFor();
   if(!(await p.locator('#success-dialog').innerText()).includes('混合参照'))throw Error('lesson missing');
   stage='ending';
   await p.keyboard.press('Escape');await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await p.locator('#open-result').click();await p.locator('#finish').click();await resume();
   const art=p.locator('img[src$="result-valley-spreadsheet-supplies.webp"]');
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
