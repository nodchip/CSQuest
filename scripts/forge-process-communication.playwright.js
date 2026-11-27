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
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs','forge-scheduler-policies','forge-task-contexts'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'forge',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const click=selector=>p.locator(selector).click({timeout:8000});
   const resume=async()=>{await p.reload();await click('#continue');};
   const choice=index=>p.locator(`[data-new-choice="${index}"]`);
   const choose=async indices=>{for(const index of indices)await choice(index).click();};
   const check=()=>click('#new-check');
   const trial=()=>click('#forge-process-communication-trial');
   const report=p.locator('#forge-process-communication-trial-results');
   const quest=p.getByRole('button',{name:/別々の作業場へ結果を届ける/});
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
   await choose([0]);await p.locator('#forge-process-communication-trial').focus();await p.keyboard.press('Space');
   if(!await report.locator('h4').evaluate(heading=>heading===document.activeElement))throw Error('trial heading not focused');
   await claim('パイプで受け取った印　A・B');await check();
   if(!(await p.locator('#new-step').innerText()).includes('1 / 8'))throw Error('environment payload accepted');
   await choose([0,1]);await trial();await claim('パイプの中はバイトの列');await check();
   await choose([1]);await trial();await claim('待つ方式の読取りは待ちます','EAGAIN','EOF（戻り値０）','残った印 A・B');await check();
   await choose([0]);await trial();await claim('同じ端末の別プロセス','7・9');await check();
   await choose([2]);await trial();await claim('受け取った値　7・0。合図 あり');await check();
   if(!(await p.locator('#new-step').innerText()).includes('4 / 8'))throw Error('early notification accepted');
   await choose([2,1]);await resume();
   if(await choice(1).getAttribute('aria-pressed')!=='true')throw Error('synchronization choice not persisted');
   await trial();await claim('受け取った値　7・9。合図 あり');await check();
   await choose([1]);await trial();await claim('2 回送りました','1 回届きました','7・9');await check();
   await choose([0]);await trial();await claim('最初の子は 青','次に起動した子は 赤');await check();
   await choose([0]);await trial();await claim('２回目は 伝言なし','読取りのたびに 1・1','更新が届く前に 0','届いた後に 1・1');await check();
   await choose([1]);await trial();await claim('子の設定　青。親が読んだ結果　7','最後の書き口も閉じると EOF');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('query report overflow');
   await check();
   if(!(await p.locator('#success-dialog').innerText()).includes('プロセス間通信'))throw Error('lesson missing');
   await p.keyboard.press('Escape');
   await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await click('#open-result');await click('#finish');await resume();
   const art=p.locator('img[src$="result-forge-process-communication.webp"]');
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
