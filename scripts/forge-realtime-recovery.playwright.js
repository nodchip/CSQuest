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
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs','forge-scheduler-policies','forge-realtime-energy'];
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
   const trial=()=>click('#forge-realtime-recovery-trial');
   const report=p.locator('#forge-realtime-recovery-trial-results');
   const quest=p.getByRole('button',{name:/合図が途切れた灯り炉を立て直す/});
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
   await choose([2]);await p.locator('#forge-realtime-recovery-trial').focus();await p.keyboard.press('Space');
   if(!await report.locator('h4').evaluate(heading=>heading===document.activeElement))throw Error('trial heading not focused');
   await claim('準備 3 刻、合図から完了まで 4 刻');await check();
   if(!(await p.locator('#new-step').innerText()).includes('1 / 8'))throw Error('unpinned page accepted');
   await choose([2,1]);await trial();await claim('準備 3 刻、合図から完了まで 1 刻');await check();
   await choose([1]);await trial();await claim('時刻 2','書込みを先にすると時刻5');await check();
   await choose([1]);await trial();await claim('時刻 3 に再起動','時刻 5 に再起動');await check();
   await choose([1]);await trial();await claim('進捗 0','6刻まで再起動 なし','確認が途絶えて 3 刻');await check();
   await choose([0]);await trial();await claim('表示は「準備できた」');await check();
   if(!(await p.locator('#new-step').innerText()).includes('5 / 8'))throw Error('stale ready display accepted');
   await choose([0,1]);await trial();await claim('表示は「確認中」');await check();
   await choose([2]);await resume();
   if(await choice(2).getAttribute('aria-pressed')!=='true')throw Error('restart selection not restored');
   await trial();await claim('設定を確認する。表示「確認中」','新しい確認が届く。表示「準備できた」');await check();
   await choose([0]);await trial();await claim('時刻 3 に急ぎの仕事','協調方式で進行中の仕事が譲らない場合は時刻 5');await check();
   await choose([2]);await trial();await claim('選んだ組合せの完了は時刻 6');await check();
   if(!(await p.locator('#new-step').innerText()).includes('8 / 8'))throw Error('missing disk readiness accepted');
   await choose([2,0]);await trial();await claim('完了は時刻 3','時刻 8 に完了');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('query report overflow');
   await check();
   if(!(await p.locator('#success-dialog').innerText()).includes('監視タイマー'))throw Error('lesson missing');
   await p.keyboard.press('Escape');
   await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await click('#open-result');await click('#finish');await resume();
   const art=p.locator('img[src$="result-forge-realtime-recovery.webp"]');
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
