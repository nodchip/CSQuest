async page=>{
 const results=[];
 for(const width of [213,390,1200,1280]){
  const context=await page.context().browser().newContext({viewport:{width,height:900}});
  const p=await context.newPage(),errors=[];
  p.on('pageerror',error=>errors.push(String(error)));
  try{
   await p.goto(new URL('./',page.url()).href);
   await p.evaluate(async()=>{
    const world=await import('./src/world-progress.js');
    const story=await import('./src/story-climax.js');
    const {workshopHelpingIds}=await import('./src/workshop-journey-data.js');
    const completed=[...workshopHelpingIds.slice(0,2),...world.storyRegions.flatMap(region=>world.worldRegionQuests[region].slice(0,2)),
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs','garden-combinations','garden-mosaic','garden-output-works','garden-frame-works','garden-media-choices'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'garden',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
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
   const trial=()=>click('#garden-sampling-studio-trial');
   const report=p.locator('#garden-sampling-studio-trial-results');
   const quest=p.getByRole('button',{name:/花の形と灯りを記録する/});
   const open=async()=>{
    await click('#garden-open-quests');
    const group=p.getByRole('button',{name:/絵と光を記録する/});
    while(!await group.count()){
     const next=p.getByRole('button',{name:'次の種類 →'});
     if(!await next.count())throw Error('platform group missing');
     await next.click();
    }
    await group.click();
   };
   const claim=async(...expected)=>{
    const text=await report.innerText();
    for(const phrase of expected)if(!text.includes(phrase))throw Error('missing report text: '+phrase);
   };
   await resume();await open();await quest.click();
   await choose([2]);await p.locator('#garden-sampling-studio-trial').focus();await p.keyboard.press('Space');
   if(!await report.locator('h4').evaluate(heading=>heading===document.activeElement))throw Error('trial heading not focused');
   await claim('25 マスを塗ります','内側にあるのは 10 マス');await check();
   if(!(await p.locator('#new-step').innerText()).includes('1 / 9'))throw Error('bounding rectangle accepted');
   await choose([2,0]);await trial();await claim('塗ったマス 10 個','4・3・2・1・0');await check();
   await choose([0]);await trial();await claim('塗る回数は 1・2・2・1');await check();
   if(!(await p.locator('#new-step').innerText()).includes('2 / 9'))throw Error('overdraw accepted');
   await choose([0,1]);await trial();await claim('塗る回数は 1・1・1・1');await check();
   await choose([2]);await trial();await claim('1 点','25 %');
   if(await report.locator('.garden-output-swatches span').count()!==25)throw Error('coverage grid missing');
   await check();
   await choose([1]);await trial();await claim('100 画素');
   if(await report.locator('.garden-output-swatches span').count()!==100)throw Error('higher resolution missing');
   await check();
   await choose([1]);await trial();await claim('1 Hz の灯は 5・10・5・0','5 Hz の灯は 5・10・5・0','元の速さを一つに決められません');await check();
   await choose([0]);await trial();await claim('どちらも 5・10・5・0 と記録');await check();
   if(!(await p.locator('#new-step').innerText()).includes('6 / 9'))throw Error('under-sampling accepted');
   await choose([0,2]);await resume();
   if(await choice(2).getAttribute('aria-pressed')!=='true')throw Error('sampling rate not restored');
   await trial();await claim('毎秒12回');await check();
   await choose([1]);await trial();await claim('0.2。記録 00、範囲内','4.2。記録 11、範囲外');await check();
   await choose([0]);await trial();await claim('2.2・5.1・8.4・4.3 → 2.6・4.7・8.8・3.9','2・5・8・4 → 2・5・8・4');await check();
   await choose([2]);await trial();await claim('2・5・8・4 → 2・6・8・4','2・5・8・4 → 2・5・欠損・4');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('operation report overflow');
   await check();
   if(!(await p.locator('#success-dialog').innerText()).includes('ラスタ化'))throw Error('lesson missing');
   await p.keyboard.press('Escape');
   await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await click('#open-result');await click('#finish');await resume();
   const art=p.locator('img[src$="result-garden-sampling-studio.webp"]');
   await art.evaluate(img=>img.decode());
   if(await art.evaluate(img=>img.naturalWidth)<1000)throw Error('ending art missing');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('horizontal overflow');
   if(await p.locator('#new-back').innerText()!=='星読みの庭園へ戻る')throw Error('incorrect region return');
   await click('#new-back');await open();
   if(!(await quest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion missing');
   results.push({width,ok:errors.length===0,errors});
  }catch(error){results.push({width,ok:false,error:String(error),errors});}
  finally{await context.close();}
 }
 return {ok:results.every(result=>result.ok),results};
}
