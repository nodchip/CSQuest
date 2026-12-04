async page=>{
 const results=[];
 for(const width of [390,1280]){
  const context=await page.context().browser().newContext({viewport:{width,height:width===390?844:800}});
  const p=await context.newPage(),errors=[];
  p.on('pageerror',error=>errors.push(String(error)));
  try{
   await p.goto(new URL('./',page.url()).href);
   await p.evaluate(async()=>{
    const world=await import('./src/world-progress.js');
    const story=await import('./src/story-climax.js');
    const completed=[...world.storyRegions.flatMap(region=>world.worldRegionQuests[region].slice(0,2)),
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'mid-archive',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const click=selector=>p.locator(selector).click({timeout:8000});
   const resume=async()=>{await p.reload();await click('#continue');};
   const choice=index=>p.locator(`[data-new-choice="${index}"], [data-group-choice="${index}"]`);
   const choose=async indices=>{for(const index of indices){
    const option=choice(index);
    await option.waitFor({timeout:8000});
    if(await option.getAttribute('type')==='radio')await option.check();
    else await option.click();
   }};
   const reasons=["最後は2、3、5番","一の位が小さい順","同じ箱の20と10","数える欄"];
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
   const trial=p.locator('#archive-distribution-trial');
   const report=p.locator('#archive-distribution-trial-results');
   const quest=p.getByRole('button',{name:/宝石を数と桁と範囲で仕分ける/});
   const open=async()=>{
    await click('#archive-open-quests');
    const group=p.getByRole('button',{name:/文庫と橋を手入れする/});
    while(!await group.count()){
     const next=p.getByRole('button',{name:'次の種類 →'});
     if(!await next.count())throw Error('archive quest group missing');
     await next.click();
    }
    await group.click();
   };
   await resume();await open();await quest.click();
   await choose([0,2]);await trial.focus();await p.keyboard.press('Space');
   if(!(await report.innerText()).includes('0B・0A・1・2B・2A'))throw Error('unstable counting result missing');
   if(!(await report.innerText()).includes("先の0Aが2番"))throw Error('choice-specific explanation missing');
   if(!await report.locator('h4').evaluate(heading=>heading===document.activeElement))throw Error('trial heading not focused');
   await choose([2,1]);await check();
   if(!(await p.locator('#new-status').innerText()).includes('数えて置いてみる'))throw Error('accepted without trial');
   await trial.click();
   if(!(await report.innerText()).includes('0A・0B・1・2A・2B'))throw Error('stable counting result missing');
   await check();
   await choose([1,2]);await trial.click();
   if(!(await report.innerText()).includes('次の仕分け 11A・11B・21・12・22'))throw Error('wrong digit order example missing');
   await choose([1,0,2,3]);await trial.click();
   if(!(await report.innerText()).includes('番号順または同じ番号の到着順を保てませんでした'))throw Error('unstable digit order example missing');
   await resume();
   if(!await choice(0).isChecked()||!await choice(3).isChecked())throw Error('radix choices not restored');
   await choose([2]);await trial.click();
   if(!(await report.innerText()).includes('次の仕分け 11A・11B・12・21・22'))throw Error('stable radix result missing');
   await check();
   await choose([1]);await trial.click();
   if(!(await report.innerText()).includes('逆順の札が残っています'))throw Error('unsorted bucket example missing');
   await choose([1,0]);await trial.click();
   const buckets=await report.innerText();
   if(!buckets.includes('4 回比較')||!buckets.includes('28 回比較'))throw Error('bucket concentration measurement missing');
   await check();
   await choose([0,1,2]);await trial.click();
   if(!(await report.innerText()).includes('1000 欄'))throw Error('range work missing');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('trial horizontal overflow');
   await check();
   if(reviewed!==reasons.length)throw Error('missing solution reviews');
   await p.locator('#success-dialog[open]').waitFor();
   if(!(await p.locator('#success-dialog').innerText()).includes('バケット整列'))throw Error('lesson missing');
   await p.keyboard.press('Escape');
   await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await click('#open-result');await click('#finish');await resume();
   const art=p.locator('img[src$="result-archive-distribution-work.webp"]');
   await art.evaluate(img=>img.decode());
   if(await art.evaluate(img=>img.naturalWidth)<1200)throw Error('ending art missing');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('ending horizontal overflow');
   await click('#new-back');await open();
   if(!(await quest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion missing');
   results.push({width,ok:errors.length===0,errors});
  }catch(error){results.push({width,ok:false,error:String(error),errors});}
  finally{await context.close();}
 }
 return {ok:results.every(result=>result.ok),results};
}
