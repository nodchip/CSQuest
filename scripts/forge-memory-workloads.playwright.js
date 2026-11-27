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
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs','forge-scheduler-policies','forge-task-contexts','forge-memory-layout','forge-memory-latencies'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'forge',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true,
    }));
   });
   const click=selector=>p.locator(selector).click({timeout:8000});
   const resume=async()=>{await p.reload();await click('#continue');};
   const choice=index=>p.locator('[data-new-choice="'+index+'"]');
   const choose=async indices=>{for(const index of indices)await choice(index).click();};
   const check=()=>click('#new-check');
   const trial=()=>click('#forge-memory-workloads-trial');
   const report=p.locator('#forge-memory-workloads-trial-results');
   const quest=p.getByRole('button',{name:/命令とデータに合う記憶棚を選ぶ/});
   const open=async()=>{
    await click('#forge-open-quests');
    const group=p.getByRole('button',{name:/計算道具を動かす/});
    while(!await group.count()){
     const next=p.getByRole('button',{name:'次の種類 →'});
     if(!await next.count())throw Error('latency group missing');
     await next.click();
    }
    await group.click();
   };
   const claim=async(...expected)=>{
    const text=await report.innerText();
    for(const phrase of expected)if(!text.includes(phrase))throw Error('missing report text: '+phrase);
   };
   await resume();await open();await quest.click();
   const diagram=p.locator('.memory-technology');
   if(await diagram.getByRole('listitem').count()!==3||!(await diagram.innerText()).includes('DRAM'))throw Error('memory diagram missing');
   await choose([1]);await p.locator('#forge-memory-workloads-trial').focus();await p.keyboard.press('Space');
   if(!await report.locator('h4').evaluate(heading=>heading===document.activeElement))throw Error('trial heading not focused');
   await claim('小さくて速い SRAM','費用が小さい DRAM');await check();
   if(!(await p.locator('#new-step').innerText()).includes('1 / 6'))throw Error('volatile memory chosen for durable backup');
   await choose([1,0]);await trial();await check();
   await choose([0]);await trial();await claim('まとまり番号 13','組 1、残ったタグは 3','上の12ビット');await check();
   await choose([1]);await trial();await claim('56 ns','40 ns');await check();
   await choose([2]);await trial();await claim('平均は 21.00 ns','平均は 6.00 ns');await check();
   if(!(await p.locator('#new-step').innerText()).includes('4 / 6'))throw Error('cache averages reversed');
   await choose([2,1]);await resume();
   if(await choice(1).getAttribute('aria-pressed')!=='true')throw Error('choice of cache arrangement not restored');
   await trial();
   let table=report.getByRole('table',{name:'キャッシュ構成ごとの平均アクセス時間'});
   if(await table.getByRole('columnheader').count()!==3||await table.getByRole('rowheader').count()!==3)throw Error('table header semantics missing');
   const totalRow=()=>table.getByRole('row').filter({hasText:'全体'});
   if(!await totalRow().getByRole('cell',{name:'21.00 ns'}).count()||!await totalRow().getByRole('cell',{name:'6.00 ns'}).count())throw Error('shared and separate cache totals missing');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('table report overflow');
   await check();await choose([2]);await trial();await claim('平均は 8.50 ns','平均は 18.50 ns','回数で重み付け');
   if(!await totalRow().getByRole('cell',{name:'8.50 ns'}).count()||!await totalRow().getByRole('cell',{name:'18.50 ns'}).count())throw Error('mix-dependent averages missing');
   await check();await choose([1]);await trial();
   await claim('32 刻と 11 刻','１件の所要は４刻','0.73件／刻');
   table=report.getByRole('table',{name:'８件がすべて届く時刻（刻）'});
   if(await table.getByRole('cell',{name:'32',exact:true}).count()!==5)throw Error('bank conflicts or dependencies not displayed');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('bank table report overflow');
   await check();
   if(!(await p.locator('#success-dialog').innerText()).includes('記憶バンク'))throw Error('lesson missing');
   await p.keyboard.press('Escape');await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await click('#open-result');await click('#finish');await resume();
   const art=p.locator('img[src$="result-forge-memory-workloads.webp"]');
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
