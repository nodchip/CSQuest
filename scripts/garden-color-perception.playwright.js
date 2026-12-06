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
   const trial=()=>click('#garden-color-perception-trial');
   const report=p.locator('#garden-color-perception-trial-results');
   const quest=p.getByRole('button',{name:/光とインクで花の色を作る/});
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
   await choose([0]);await p.locator('#garden-color-perception-trial').focus();await p.keyboard.press('Space');
   if(!await report.locator('h4').evaluate(heading=>heading===document.activeElement))throw Error('trial heading not focused');
   await claim('8・3・0','2・1・7');await check();
   if(!(await p.locator('#new-step').innerText()).includes('1 / 8'))throw Error('strict RGB to cone mapping accepted');
   await choose([0,1]);await trial();await claim('長い、中くらい、短い波長');await check();
   await choose([2]);await trial();await claim('11・11・8','条件等色');await check();
   await choose([0]);await trial();await claim('光は 黄');
   if(await report.locator('.garden-output-swatches span').count()!==1)throw Error('light combination swatch missing');
   await check();
   await choose([1]);await trial();await claim('0・1・0','緑 の見本');await check();
   await choose([2]);await trial();await claim('黒い版だけで刷った場合は0・0・0','K は黒');await check();
   await choose([0]);await resume();
   if(await choice(0).getAttribute('aria-pressed')!=='true')throw Error('saturation selection not restored');
   await trial();await claim('255・128・128','彩度0');
   if(await report.locator('.garden-output-swatches span').count()!==2)throw Error('HSV swatches missing');
   await check();
   await choose([1]);await trial();await claim('赤 0.2126、青 0.0722');await check();
   await choose([0]);await trial();await claim('63・137・255・255・255');await check();
   if(!(await p.locator('#new-step').innerText()).includes('8 / 8'))throw Error('clipping accepted');
   await choose([0,2]);await trial();await claim('62・124・188・231・248','320倍','sRGB');
   if(await report.locator('.garden-output-swatches span').count()!==5)throw Error('tone series missing');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('operation report overflow');
   await check();
   if(!(await p.locator('#success-dialog').innerText()).includes('相対輝度')&&
      !(await p.locator('#success-dialog').innerText()).includes('輝度'))throw Error('lesson missing');
   await p.keyboard.press('Escape');
   await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await click('#open-result');await click('#finish');await resume();
   const art=p.locator('img[src$="result-garden-color-perception.webp"]');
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
