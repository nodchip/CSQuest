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
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs','data-filter','data-join','valley-database-pipeline','valley-query-cards','valley-schema-cards','valley-ledger-keys'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'valley',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const click=selector=>p.locator(selector).click({timeout:8000});
   const resume=async()=>{await p.reload();await click('#continue');};
   const choice=index=>p.locator(`[data-new-choice="${index}"]`);
   const choose=async indices=>{for(const index of indices)await choice(index).click();};
   const check=()=>click('#new-check');
   const trial=()=>click('#valley-ledger-normalization-trial');
   const report=p.locator('#valley-ledger-normalization-trial-results');
   const quest=p.getByRole('button',{name:/配達台帳を元に戻せる形に分ける/});
   const open=async()=>{
    await click('#valley-open-quests');
    const group=p.getByRole('button',{name:/荷物と届け先を確かめる/});
    while(!await group.count()){
     const next=p.getByRole('button',{name:'次の種類 →'});
     if(!await next.count())throw Error('delivery group missing');
     await next.click();
    }
    await group.click();
   };
   const claim=async(...expected)=>{
    const text=await report.innerText();
    for(const phrase of expected)if(!text.includes(phrase))throw Error('missing report text: '+phrase);
   };
   await resume();await open();await quest.click();
   await choose([0,1,2]);await p.locator('#valley-ledger-normalization-trial').focus();await p.keyboard.press('Space');
   if(!await report.locator('h4').evaluate(heading=>heading===document.activeElement))throw Error('trial heading not focused');
   await claim('講座名を一度だけ保存');await check();
   if(!(await p.locator('#new-step').innerText()).includes('1 / 7'))throw Error('wrong anomaly decision accepted');
   await choice(1).click();await resume();
   if(await choice(2).getAttribute('aria-pressed')!=='true')throw Error('partial selection not restored');
   await choose([3]);await trial();await check();
   await choose([1]);await trial();await claim('各行の各欄は一つの値');await check();
   await choose([1]);await trial();await claim('第２正規形を満たしません');await check();
   await choose([3]);await trial();await claim('唯一の候補キーは１列','第３正規形を満たしません');await check();
   await choose([0]);await trial();await claim('元の台帳になかった行','無損失といえません');
   await choose([0,2]);await trial();await claim('正しく復元できます','村番号・薬草 → 札番号');await check();
   if(!(await p.locator('#new-step').innerText()).includes('5 / 7'))throw Error('lossless split without preservation was accepted');
   await choose([2,1]);await trial();await claim('元の規則がすべて導けます');await check();
   await choose([0]);await trial();await claim('BCNF に違反','第３正規形を満たします');await check();
   await choose([1]);await trial();await claim('BCNF ／ BCNF','村・薬草 → 棚');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('query report overflow');
   await check();
   if(!(await p.locator('#success-dialog').innerText()).includes('元の行を復元'))throw Error('lesson missing');
   await p.keyboard.press('Escape');
   await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await click('#open-result');await click('#finish');await resume();
   const art=p.locator('img[src$="result-valley-ledger-normalization.webp"]');
   await art.evaluate(img=>img.decode());
   if(await art.evaluate(img=>img.naturalWidth)<1000)throw Error('ending art missing');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('horizontal overflow');
   await click('#new-back');await open();
   if(!(await quest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion missing');
   results.push({width,ok:errors.length===0,errors});
  }catch(error){results.push({width,ok:false,error:String(error),errors});}
  finally{await context.close();}
 }
 return {ok:results.every(result=>result.ok),results};
}
