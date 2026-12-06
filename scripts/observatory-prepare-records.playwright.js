async page=>{
 const results=[];
 for(const width of [213,390,1200]){
  const context=await page.context().browser().newContext({viewport:{width,height:900}});
  const p=await context.newPage(),errors=[];
  p.on('pageerror',error=>errors.push(String(error)));
  try{
   await p.goto(new URL('./',page.url()).href);
   await p.evaluate(async()=>{
    const world=await import('./src/world-progress.js');
    const story=await import('./src/story-climax.js');
    const completed=[...world.storyRegions.flatMap(region=>world.worldRegionQuests[region].slice(0,2)),
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs','observatory-devices','observatory-iris-fieldwork'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'observatory',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const click=selector=>p.locator(selector).click({timeout:8000});
   const resume=async()=>{await p.reload();await click('#continue');};
   const choice=index=>p.locator(`[data-new-choice="${index}"]`);
   const choose=async indices=>{for(const index of indices)await choice(index).click();};
   const check=async()=>{
    await click('#new-check');
    const review=p.locator('#new-next:visible');
    if(await review.count())await review.click();
   };
   const trial=p.locator('#observatory-prepare-records-trial');
   const report=p.locator('#observatory-prepare-records-trial-results');
   const quest=p.getByRole('button',{name:/欠けた観測記録を整えて比べる/});
   const open=async()=>{
    await click('#observatory-open-quests');
    const group=p.getByRole('button',{name:/予測の方法を試す/});
    while(!await group.count()){
     const next=p.getByRole('button',{name:'次の種類 →'});
     if(!await next.count())throw Error('observatory quest group missing');
     await next.click();
    }
    await group.click();
   };
   await resume();await open();await quest.click();
   await choose([0,1,2]);await check();
   if(!(await p.locator('#new-status').innerText()).includes('数値を変換して比べる'))throw Error('accepted without trial');
   await trial.focus();await p.keyboard.press('Space');
   if(!await report.locator('h4').evaluate(heading=>heading===document.activeElement))throw Error('trial heading not focused');
   if(!(await report.innerText()).includes('高さ 190。最小値と最大値で変換すると 1.5'))throw Error('out-of-range normalization missing');
   await check();
   await choose([0,1,3]);await trial.click();
   if(!(await report.innerText()).includes('北の4件では、補完だけで 3 件、欠損の印も使う規則で 4 件正解'))throw Error('missing-indicator contrast missing');
   await check();
   await choose([0,2]);await trial.click();
   const colors=await report.innerText();
   if(!colors.includes('0 0 0 1 0')||!colors.includes('0 0 0 0 1'))throw Error('unknown and missing were collapsed');
   await check();
   await choose([4]);await trial.click();
   if(!(await report.innerText()).includes('上限が 180 から 181 に動きました'))throw Error('training-test contamination missing');
   await check();
   if(!(await p.locator('#new-step').innerText()).includes('4 / 5'))throw Error('wrong pipeline accepted');
   await resume();
   if(await choice(4).getAttribute('aria-pressed')!=='true')throw Error('pipeline selection not restored');
   await choose([4,0,1,2,3]);await trial.click();
   if(!(await report.innerText()).includes('訓練だけから作る変換基準は高さ 160〜180'))throw Error('training-only fit missing');
   await check();
   await choose([0,1]);await trial.click();
   const tested=await report.innerText();
   if(!tested.includes('最近傍は 4 / 6、中心方式は 5 / 6')||!tested.includes('J。最近傍 太陽、中心方式 月'))throw Error('independent classification results missing');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('trial horizontal overflow');
   await check();
   if(!(await p.locator('#success-dialog').innerText()).includes('前処理'))throw Error('lesson missing');
   await p.keyboard.press('Escape');
   await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await click('#open-result');await click('#finish');await resume();
   const art=p.locator('img[src$="result-observatory-prepare-records.webp"]');
   await art.evaluate(img=>img.decode());
   if(await art.evaluate(img=>img.naturalWidth)<1200)throw Error('ending art missing');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('ending horizontal overflow');
   await click('#new-back');await open();
   if(!(await quest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion missing');
   results.push({width,ok:errors.length===0,errors});
  }catch(error){results.push({width,ok:false,error:String(error),errors});}
  finally{await context.close();}
 }
 return {ok:results.every(result=>result.ok),results};
}
