async page=>{
 const runs=[];
 for(const viewport of [{width:1280,height:800},{width:390,height:844}]){
  const context=await page.context().browser().newContext({viewport,reducedMotion:'reduce'});
  const p=await context.newPage();
  const errors=[];
  p.on('pageerror',error=>errors.push(error.message));
  try{
   await p.goto(new URL('./',page.url()).href);
   await p.locator('#new').waitFor();
   await p.waitForLoadState('networkidle');
   const transfer=await p.evaluate(()=>{
    const scripts=performance.getEntriesByType('resource').filter(entry=>new URL(entry.name).pathname.endsWith('.js'));
    return {
     requests:scripts.length,
     transferBytes:scripts.reduce((sum,entry)=>sum+entry.transferSize,0),
     bodyBytes:scripts.reduce((sum,entry)=>sum+entry.encodedBodySize,0),
    };
   });
   const positions={};
   const locate=async(name,selector)=>{
    const control=p.locator(selector).first();
    await control.waitFor({state:'visible'});
    positions[name]=await control.evaluate(node=>Math.ceil(node.getBoundingClientRect().bottom));
   };
   await locate('title','#new');
   await p.locator('#new').click();
   await locate('arrival','#next');
   await p.locator('#next').click();
   await locate('introduction','#accept');
   await p.locator('#accept').click();
   await locate('execute','#execute');
   await p.locator('[data-command=forward]').click();
   await p.locator('#execute').click();
   await p.locator('.result').waitFor();
   await p.evaluate(()=>window.scrollTo(0,0));
   await locate('executeAfterFailure','#execute');
   await p.locator('[data-command=forward]').click();
   await p.locator('#execute').click();
   await p.locator('#open-result').click();
   await p.locator('#return').click();
   await locate('ending','#back');
   await p.locator('#back').click();
   await locate('hub','#workshop-open-quests');
   await p.reload();
   await locate('resume','#continue');
   const resumePrimary=await p.locator('#continue').evaluate(node=>node.classList.contains('primary'));
   await p.locator('#continue').click();
   await p.locator('#workshop-open-quests').waitFor();
   runs.push({viewport,transfer,positions,resumePrimary,errors});
  }finally{
   await context.close();
  }
 }
 return {ok:runs.every(run=>!run.errors.length),runs};
}
