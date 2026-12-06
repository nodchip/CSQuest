async page=>{
 const results=[];
 for(const viewport of [{width:1280,height:800},{width:390,height:844}]){
  const context=await page.context().browser().newContext({viewport,reducedMotion:'reduce'});
  const p=await context.newPage(),errors=[];
  p.on('pageerror',error=>errors.push(error.message));
  try{
   let seen=new Set();
   const measure=async()=>{
    await p.waitForLoadState('networkidle');
    const entries=await p.evaluate(()=>performance.getEntriesByType('resource')
     .filter(entry=>new URL(entry.name).pathname.endsWith('.js'))
     .map(({name,transferSize,encodedBodySize})=>({name,transferSize,encodedBodySize})));
    const added=entries.filter(entry=>!seen.has(entry.name));
    seen=new Set(entries.map(entry=>entry.name));
    return {requests:added.length,transferBytes:added.reduce((sum,item)=>sum+item.transferSize,0),
     bodyBytes:added.reduce((sum,item)=>sum+item.encodedBodySize,0),
     largest:added.sort((a,b)=>b.transferSize-a.transferSize).slice(0,3)
      .map(item=>[new URL(item.name).pathname,item.transferSize])};
   };
   const click=selector=>p.locator(selector).click();
   await p.goto(new URL('./',page.url()).href);
   await p.locator('#new').waitFor();
   const title=await measure();
   await click('#new');await click('#next');await click('#accept');
   await p.locator('#execute').waitFor();
   const start=await measure();
   await click('[data-command=forward]');await click('[data-command=forward]');await click('#execute');
   await click('#open-result');
   await click('#return');await click('#back');
   await click('#workshop-open-quests');
   const quest=p.locator('[data-board-quest="workshop-steps"]');
   if(!await quest.isVisible())await click('.quest-nav-practice > summary');
   const hub=await measure();
   await quest.click();
   await p.locator('#new-check').waitFor();
   const lesson=await measure();
   results.push({viewport,title,start,hub,lesson,errors});
  }finally{await context.close();}
 }
 return {ok:results.every(result=>result.errors.length===0),results};
}
