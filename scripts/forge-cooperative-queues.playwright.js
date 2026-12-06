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
    const review=p.locator('#new-next:visible');
    if(await review.count())await review.click();
   };
   const trial=()=>click('#forge-cooperative-queues-trial');
   const report=p.locator('#forge-cooperative-queues-trial-results');
   const quest=p.getByRole('button',{name:/道具と作業台をゆずり合う/});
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
   await choose([0]);await p.locator('#forge-cooperative-queues-trial').focus();await p.keyboard.press('Space');
   if(!await report.locator('h4').evaluate(heading=>heading===document.activeElement))throw Error('trial heading not focused');
   await claim('Bは時刻 6 に始まり、時刻 7');await check();
   if(!(await p.locator('#new-step').innerText()).includes('1 / 8'))throw Error('unyielding work accepted');
   await choose([0,1]);await trial();await claim('Bは時刻 2 に始まり、時刻 3');await check();
   await choose([2]);await trial();await claim('時刻 1 に始まり、時刻 3','Aの完了は時刻 5');await check();
   await choose([0]);await trial();await claim('眠ったまま');await check();
   if(!(await p.locator('#new-step').innerText()).includes('3 / 8'))throw Error('lost notification accepted');
   await choose([0,1]);await resume();
   if(await choice(1).getAttribute('aria-pressed')!=='true')throw Error('compare-and-wait selection not restored');
   await trial();await claim('0 人','もう空いたと案内された','Bは待たずに戻り');await check();
   await choose([0]);await trial();await claim('通知された人数は 1 人','Bは取れなかった');await check();
   await choose([1]);await trial();await claim('移動 118','移動 60');await check();
   await choose([2]);await trial();await claim('Aの残りを送ります','Bの到着は時刻 2');await check();
   await choose([1]);await trial();await claim('全作業が時刻 5 に完了');await check();
   await choose([1]);await trial();await claim('乙は時刻5まで呼ばれません');await check();
   if(!(await p.locator('#new-step').innerText()).includes('8 / 8'))throw Error('unbounded priority accepted');
   await choose([1,2]);await trial();await claim('丙は時刻 3','乙を時刻4に案内');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('operation report overflow');
   await check();
   if(!(await p.locator('#success-dialog').innerText()).includes('協調スケジューリング'))throw Error('lesson missing');
   if(!(await p.locator('#success-dialog').innerText()).includes('FUTEX_WAIT'))throw Error('the name of the real operation is missing after completion');
   await p.locator('#success-dialog summary').click();
   await p.getByRole('link',{name:'FUTEX_WAIT（Linux man-pages）',exact:true}).waitFor();
   await p.keyboard.press('Escape');
   await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await click('#open-result');await click('#finish');await resume();
   const art=p.locator('img[src$="result-forge-cooperative-queues.webp"]');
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
