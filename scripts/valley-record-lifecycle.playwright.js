async page=>{
 const results=[];
 for(const width of [390,1280]){
  const context=await page.context().browser().newContext({viewport:{width,height:width===1280?800:844}});
  const p=await context.newPage(),errors=[];
  p.on('pageerror',error=>errors.push(String(error)));
  p.setDefaultTimeout(7500);
  let stage='open';
  try{
   await p.goto(new URL('./',page.url()).href);
   await p.evaluate(async()=>{
    const world=await import('./src/world-progress.js');
    const story=await import('./src/story-climax.js');
    const completed=[...world.storyRegions.flatMap(region=>world.worldRegionQuests[region].slice(0,2)),
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs',
     'data-filter','data-join','valley-database-pipeline'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'valley',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const resume=async()=>{await p.reload();await p.locator('#continue').click();};
   const open=async()=>{
    await p.locator('#valley-open-quests').click();
    const group=p.getByRole('button',{name:/配達の記録を作り、使い終える/});
    for(let i=0;i<20;i++){
     if(await group.count()){await group.click();return;}
     const next=p.getByRole('button',{name:'次の種類 →'});
     if(!await next.count())break;
     await next.click();
    }
    throw Error('lifecycle group missing');
   };
   const quest=p.getByRole('button',{name:/配達の記録を作って届け、あとで見直す/});
   const choice=index=>p.locator('[data-new-choice="'+index+'"]');
   const reasons=["同じ形にそろえる","同じ配達かを照らし合わせ","足して5束","時点を残せば","元の5束に1束","写しにも同じ内容"];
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
   const trial=async()=>{
    await p.locator('#valley-record-lifecycle-trial').click();
    if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('lifecycle table overflow');
   };
   const report=p.locator('#valley-record-lifecycle-trial-results');
   const mustShow=async phrase=>{
    if(!(await report.innerText()).includes(phrase))throw Error('result missing '+phrase);
   };
   const answer=async indices=>{for(const index of indices)await choice(index).click();await trial();};
   await resume();await open();
   if((await quest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('quest was already complete');
   await quest.click();
   stage='recognize lifecycle and repeat using retained records';
   await answer([1,3,4,0,2]);await mustShow('目的に合わせて処理');await check();
   if(!(await report.innerText()).includes("欄や単位をそろえると"))throw Error('choice-specific explanation missing');
   if(!(await p.locator('#new-step').innerText()).includes('1 / 6'))throw Error('early reporting accepted');
   for(const index of [1,3,4,0,2])await choice(index).click();
   await choice(1).focus();await p.keyboard.press('Space');await resume();
   if(!(await choice(1).innerText()).startsWith('1番'))throw Error('initial stage not saved');
   await answer([4,3,0,2]);await mustShow('五段階');
   if(await p.locator('.task-columns').getByRole('table',{name:'データを扱う五つの段階'}).getByRole('rowheader').count()!==5)throw Error('stages missing');await check();
   await answer([2]);await mustShow('二重になった控え');await check();
   await answer([0]);await mustShow('合計は5束');
   if(!(await p.locator('.task-columns').getByRole('table',{name:'集計の前後で記録を読み出す'}).innerText()).includes('V3 北の村 1束'))throw Error('late record missing');
   await check();
   await answer([1]);await mustShow('保管した版');await check();
   await answer([2]);await mustShow('集計は6束');await check();
   await answer([0]);await mustShow('媒体から情報を安全に処理');await check();
   if(reviewed!==reasons.length)throw Error('missing solution reviews');
   await p.locator('#success-dialog[open]').waitFor();
   if(!(await p.locator('#success-dialog').innerText()).includes('6束に訂正'))throw Error('lesson missing');
   stage='ending';
   await p.keyboard.press('Escape');await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await p.locator('#open-result').click();await p.locator('#finish').click();await resume();
   const art=p.locator('img[src$="result-valley-record-lifecycle.webp"]');
   await art.evaluate(img=>img.decode());
   if(await art.evaluate(img=>img.naturalWidth)<1000)throw Error('ending art missing');
   await p.locator('#new-back').click();await open();
   if(!(await quest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion missing');
   results.push({width,ok:errors.length===0,errors});
  }catch(error){results.push({width,ok:false,stage,error:String(error),errors});}
  finally{await context.close();}
 }
 return {ok:results.every(result=>result.ok),results};
}
