async page=>{
 const results=[];
 for(const width of [390,1280]){
  const context=await page.context().browser().newContext({viewport:{width,height:width===1280?800:844}});
  const p=await context.newPage(),errors=[];
  p.on('pageerror',error=>errors.push(String(error)));
  try{
   await p.goto(new URL('./',page.url()).href);
   await p.evaluate(async()=>{
    const world=await import('./src/world-progress.js');
    const story=await import('./src/story-climax.js');
    const {workshopHelpingIds}=await import('./src/workshop-journey-data.js');
    const completed=[...workshopHelpingIds.slice(0,2),...world.storyRegions.flatMap(region=>world.worldRegionQuests[region].slice(0,2)),
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs','forge-scheduler-policies'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'forge',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const click=selector=>p.locator(selector).click({timeout:8000});
   const resume=async()=>{await p.reload();await click('#continue');};
   const choice=index=>p.locator(`[data-new-choice="${index}"]`);
   const choose=async indices=>{for(const index of indices)await choice(index).click();};
   const check=async()=>{
    await click('#new-check');
    if(await p.locator('#new-next').isVisible())await click('#new-next');
   };
   const trial=()=>click('#forge-realtime-energy-trial');
   const report=p.locator('#forge-realtime-energy-trial-results');
   const quest=p.getByRole('button',{name:/刻限を守って灯り炉を動かす/});
   const open=async()=>{
    await click('#forge-open-quests');
    const group=p.getByRole('button',{name:/計算道具を動かす/});
    while(!await group.count()){
     const next=p.getByRole('button',{name:'次の種類 →'});
     if(!await next.count())throw Error('scheduling group missing');
     await next.click();
    }
    await group.click();
   };
   const claim=async(...expected)=>{
    const text=await report.innerText();
    for(const phrase of expected)if(!text.includes(phrase))throw Error('missing report text: '+phrase);
   };
   await resume();await open();await quest.click();
   await choose([1]);await p.locator('#forge-realtime-energy-trial').focus();await p.keyboard.press('Space');
   if(!await report.locator('h4').evaluate(heading=>heading===document.activeElement))throw Error('trial heading not focused');
   await claim('ハードリアルタイム。警告灯','ソフトリアルタイム。映像');await check();
   if(!(await p.locator('#new-step').innerText()).includes('1 / 10'))throw Error('reversed deadline class accepted');
   await choose([1,0]);await trial();await check();
   await choose([2]);await trial();await claim('平均 2 刻、期限超過 1 回','平均 3 刻、期限超過 0 回');await check();
   await choose([1]);await trial();await claim('時刻 6 に B が 1 刻残ります','12刻の間の期限超過 0 回');await check();
   await choose([1]);await trial();await claim('合計で14刻','使えるのは12刻');await check();
   await choose([2]);await trial();await claim('開始は 0・4・9','開始は 0・3・6','開始は 0・4・6');await check();
   await choose([0]);await resume();
   if(await choice(0).getAttribute('aria-pressed')!=='true')throw Error('response bound selection not restored');
   await trial();await claim('2 → 4 → 4 刻','3 → 5 → 7 刻');await check();
   await choose([1]);await trial();await claim('時刻 6 に終わります','時刻 3 に終わります');await check();
   await choose([0]);await trial();await claim('消費 18。期限を超過','最も少ない消費は 33');
   await check();
   if(!(await p.locator('#new-step').innerText()).includes('8 / 10'))throw Error('low energy with a missed deadline accepted');
   await choose([0,1]);await trial();await check();
   await choose([1]);await trial();await claim('消費 54','消費 51','消費 74');await check();
   await choose([0]);await trial();await claim('最も少ない消費は 18');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('query report overflow');
   await check();
   if(!(await p.locator('#success-dialog').innerText()).includes('リアルタイム'))throw Error('lesson missing');
   await p.keyboard.press('Escape');
   await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await click('#open-result');await click('#finish');await resume();
   const art=p.locator('img[src$="result-forge-realtime-energy.webp"]');
   await art.evaluate(img=>img.decode());
   if(await art.evaluate(img=>img.naturalWidth)<1000)throw Error('ending art missing');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('horizontal overflow');
   if(await p.locator('#new-back').innerText()!=='星鉄の鍛冶街へ戻る')throw Error('incorrect region return');
   await click('#new-back');await open();
   if(!(await quest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion missing');
   results.push({width,ok:errors.length===0,errors});
  }catch(error){results.push({width,ok:false,error:String(error),errors});}
  finally{await context.close();}
 }
 return {ok:results.every(result=>result.ok),results};
}
