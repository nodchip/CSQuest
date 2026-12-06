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
    const {workshopHelpingIds}=await import('./src/workshop-journey-data.js');
    const completed=[...workshopHelpingIds.slice(0,2),...world.storyRegions.flatMap(region=>world.worldRegionQuests[region].slice(0,2)),
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs','garden-combinations','garden-mosaic','garden-output-works','garden-frame-works','garden-media-choices','garden-sampling-studio','garden-color-perception'];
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
   const trial=()=>click('#garden-viewing-geometry-trial');
   const report=p.locator('#garden-viewing-geometry-trial-results');
   const quest=p.getByRole('button',{name:/庭をいろいろな場所から写す/});
   const open=async()=>{
    await click('#garden-open-quests');
    const group=p.getByRole('button',{name:/視点と奥行きを調べる/});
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
   await choose([0]);await p.locator('#garden-viewing-geometry-trial').focus();await p.keyboard.press('Space');
   if(!await report.locator('h4').evaluate(heading=>heading===document.activeElement))throw Error('trial heading not focused');
   await claim('高さ -1','網膜に像を結び');await check();
   await choose([2]);await trial();await claim('A （1・2・1）','B （0.25・0.5・1）');await check();
   if(!(await p.locator('#new-step').innerText()).includes('2 / 9'))throw Error('inverse projection accepted');
   await choose([2,1]);await trial();
   const projection=report.locator('canvas.garden-projection-example');
   if(await projection.count()!==1||await projection.getAttribute('aria-hidden')!=='true')throw Error('canvas or text alternative missing');
   if(!await projection.evaluate(canvas=>canvas.getContext('2d').getImageData(72,82,1,1).data[3]))throw Error('projection diagram blank');
   await claim('選んだ答えの位置');await check();
   await choose([0]);await trial();await claim('A （2・4・2）','B （0.5・1・2）');await check();
   await choose([1]);await trial();await claim('A （0.5・1・1）、B （0.5・1・1）、C （1・1・1）');await check();
   await choose([1]);await trial();await claim('カメラからの右・上・前は （-2・1・4）');await check();
   if(!(await p.locator('#new-step').innerText()).includes('5 / 9'))throw Error('wrong camera transform accepted');
   await choose([1,2]);await resume();
   if(await choice(2).getAttribute('aria-pressed')!=='true')throw Error('camera pose choice not restored');
   await trial();await claim('投影は （-0.5・0.25・1）');await check();
   await choose([1]);await trial();await claim('最初 0・0.5','模型だけを動かすと 0.25・0.5','-0.25・0.25');await check();
   await choose([0]);await trial();await claim('（0・-1・2） と （4・-1・2）','（1.5・-0.25・2） と （2.5・-0.25・2）','消失点');await check();
   await choose([2]);await trial();await claim('差 2','差 0.5','カメラ間隔 0');await check();
   await choose([0]);await trial();await claim('手前では 1、奥では 0.25');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('operation report overflow');
   await check();
   if(!(await p.locator('#success-dialog').innerText()).includes('透視投影'))throw Error('lesson missing');
   await p.keyboard.press('Escape');
   await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await click('#open-result');await click('#finish');await resume();
   const art=p.locator('img[src$="result-garden-viewing-geometry.webp"]');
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
