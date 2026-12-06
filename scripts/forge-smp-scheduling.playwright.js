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
    const review=p.locator('#new-next:visible');
    if(await review.count())await review.click();
   };
   const trial=()=>click('#forge-smp-scheduling-trial');
   const report=p.locator('#forge-smp-scheduling-trial-results');
   const quest=p.getByRole('button',{name:/二つの炉に仕事と写しを分ける/});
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
   await choose([0]);await p.locator('#forge-smp-scheduling-trial').focus();await p.keyboard.press('Space');
   if(!await report.locator('h4').evaluate(heading=>heading===document.activeElement))throw Error('trial heading not focused');
   await claim('終わるまで 4 刻','終わるまで 3 刻','終わるまで 6 刻');await check();
   if(!(await p.locator('#new-step').innerText()).includes('1 / 7'))throw Error('slower placement accepted');
   await choose([0,1]);await trial();await claim('A は控えを使って2刻');await check();
   await choose([0]);await trial();await claim('Aの4刻とB、C、Dの各2刻が重なりません','全て終わるまで 10 刻');await check();
   await choose([0,1]);await trial();await claim('炉 2 が D を開始','炉 2 が C を開始','終わるまで 6 刻','炉1だけなら 10 刻');await check();
   await choose([0]);await trial();await claim('2 刻','3 刻');await check();
   await choose([1]);await trial();await claim('割り当てられません','5 刻');await check();
   await choose([1]);await resume();
   if(await choice(1).getAttribute('aria-pressed')!=='true')throw Error('cache read choice not restored');
   await trial();await claim('炉1 M・6 ／ 炉2 I ／ 主記憶 0','炉1 S・6 ／ 炉2 S・6 ／ 主記憶 6');await check();
   await choose([2]);await trial();await claim('炉1 I ／ 炉2 M・7 ／ 主記憶 6');
   await check();
   if(!(await p.locator('#new-step').innerText()).includes('6 / 7'))throw Error('silent write accepted');
   await choose([2,1]);await trial();await claim('次に受け取る値は 7');await check();
   await choose([0]);await trial();await claim('炉1 I ／ 炉2 I ／ 主記憶 7','主記憶から 7');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('query report overflow');
   await check();
   if(!(await p.locator('#success-dialog').innerText()).includes('一貫性'))throw Error('lesson missing');
   await p.keyboard.press('Escape');
   await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await click('#open-result');await click('#finish');await resume();
   const art=p.locator('img[src$="result-forge-smp-scheduling.webp"]');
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
