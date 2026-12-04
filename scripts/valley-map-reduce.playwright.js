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
    const completed=[...world.storyRegions.flatMap(region=>world.worldRegionQuests[region].slice(0,2)),
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs','data-filter','data-join','valley-database-pipeline','valley-query-cards','valley-schema-cards','valley-er-model','valley-document-model'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'valley',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const click=selector=>p.locator(selector).click({timeout:8000});
   const resume=async()=>{await p.reload();await click('#continue');};
   const choice=index=>p.locator(`[data-new-choice="${index}"]`);
   const choose=async indices=>{for(const index of indices)await choice(index).click();};
   const reasons=["全員の札を見なくて済み","一件あたり5束","村全体の21束","薄荷は27束・5件","同じ量の仕事が速く","複数の係で札を同時に"];
   let reviewed=0;
   const check=async()=>{
    await p.locator('#new-check').click();
    const reason=p.locator('#new-reason');
    if(!await reason.isVisible())return;
    const text=await reason.innerText();
    if(!text.includes(reasons[reviewed]))throw Error('missing explanation '+reasons[reviewed]+': '+text);
    reviewed++;
    await p.keyboard.press('Enter');
   };
   const trial=()=>click('#valley-map-reduce-trial');
   const report=p.locator('#valley-map-reduce-trial-results');
   const quest=p.getByRole('button',{name:/いくつもの配達台帳を分担して集計する/});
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
   await choose([1,0,3,2]);await p.locator('#valley-map-reduce-trial').focus();await p.keyboard.press('Space');
   if(!await report.locator('h4').evaluate(heading=>heading===document.activeElement))throw Error('trial heading not focused');
   await claim('分割、変換');await check();
   await claim("薬草名がなければ、仕分け先が決まりません");
   if(!(await p.locator('#new-step').innerText()).includes('1 / 6'))throw Error('invalid MapReduce order accepted');
   await choose([0,3,2]);await choose([3]);await resume();
   if(!(await choice(3).innerText()).startsWith('2番'))throw Error('partial sequence not restored');
   await choose([0,2]);await trial();await claim('薄荷 20束・4件','セージ 16束・3件');await check();
   await choose([0]);await trial();await claim('7.33 束');
   await choose([0,1]);await trial();await claim('約 5 束','送信は 7 枚から 4 枚');await check();
   await choose([1]);await trial();await claim('西・薄荷 12束・2件','西 21束・3件');await check();
   await choose([0]);await trial();await claim('薄荷 30束・6件');
   await choose([0,2]);await trial();await claim('処理した札　P8','薄荷 27束・5件');await check();
   await choose([1]);await trial();await claim('半分には届かなくても、掛かった時間は短くなりました');await check();
   if(!(await p.locator('#new-step').innerText()).includes('5 / 6'))throw Error('ideal scaling was required for valid speedup');
   await choose([1,0]);await trial();await claim('1係で 14 刻、2係で 8 刻','12 刻');await check();
   await choose([0]);await trial();await claim('この模型で読む控えは 1 件','全体集計は 7 件');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('query report overflow');
   await check();
   if(reviewed!==reasons.length)throw Error('missing solution reviews');
   await p.locator('#success-dialog[open]').waitFor();
   if(!(await p.locator('#success-dialog').innerText()).includes('MapReduce'))throw Error('lesson missing');
   await p.keyboard.press('Escape');
   await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await click('#open-result');await click('#finish');await resume();
   const art=p.locator('img[src$="result-valley-map-reduce.webp"]');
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
