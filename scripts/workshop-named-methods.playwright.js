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
     'workshop-debug-repair','workshop-program-tools','workshop-collection-tradeoffs','workshop-memory-rooms','workshop-call-frames','workshop-machine-shelves'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'choices',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const resume=async()=>{await p.reload();await p.locator('#continue').click();};
   const open=async()=>{
    await p.locator('#workshop-open-quests').click();
    const group=p.getByRole('button',{name:/機械の中の記憶を管理する/});
    for(let i=0;i<40;i++){
     if(await group.count()){await group.click();return;}
     const next=p.getByRole('button',{name:'次の種類 →'});
     if(!await next.count())break;
     await next.click();
    }
    throw Error('lifecycle group missing');
   };
   const quest=p.getByRole('button',{name:/道具の名前で呼ぶ手順を探す/});
   const choice=index=>p.locator('[data-new-choice="'+index+'"]');
   const reasons=["名前が違うので2番","数が2増えます","操作では変わりません","実際の名前まで"];
   let reviewed=0, checkedFirstMistake=false;
   const check=async()=>{
    await p.locator('#new-check').click();
    const reason=p.locator('#new-reason');
    if(await reason.isVisible()){
     const text=await reason.innerText();
     if(!text.includes(reasons[reviewed]))throw Error('missing explanation '+reasons[reviewed]+': '+text);
     reviewed++;
     await p.keyboard.press('Enter');
    }else if(!checkedFirstMistake){
     const text=await p.locator('#new-status').innerText();
     if(!text.includes("必要な癒やす手順に届きません"))throw Error('missing consequence for the first wrong answer: '+text);
     checkedFirstMistake=true;
    }
   };
   const trial=async()=>{
    await p.locator('#workshop-named-methods-trial').click();
    if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('ledger benefits table overflow');
   };
   const report=p.locator('#workshop-named-methods-trial-results');
   const mustShow=async phrase=>{
    if(!(await report.innerText()).includes(phrase))throw Error('result missing '+phrase);
   };
   const answer=async indices=>{for(const index of indices)await choice(index).click();await trial();};
   await resume();await open();
   if((await quest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('quest was already complete');
   await quest.click();
   stage='probe a method name, follow inheritance, and observe receiver state';
   await answer([0]);await mustShow('欄にある名前');await check();
   if(!(await p.locator('#new-step').innerText()).includes('1 / 4'))throw Error('method collisions treated as equality');
   await choice(0).click();await answer([1]);await mustShow('1 light → 2 heal');await check();
   await choice(0).focus();await p.keyboard.press('Space');await resume();
   if(await choice(0).getAttribute('aria-pressed')!=='true')throw Error('method traversal choice not saved');
   await trial();await mustShow('明るい灯り → 基本');await check();
   await answer([2]);await mustShow('同じ灯りの別名');await check();
   await answer([1]);await mustShow('固定したメソッド表');await check();
   if(reviewed!==reasons.length||!checkedFirstMistake)throw Error('question checks incomplete');
   await p.locator('#success-dialog[open]').waitFor();
   if(!(await p.locator('#success-dialog').innerText()).includes('ハッシュ表'))throw Error('lesson missing');
   stage='ending';
   await p.keyboard.press('Escape');await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await p.locator('#open-result').click();await p.locator('#finish').click();await resume();
   const art=p.locator('img[src$="result-workshop-named-methods.webp"]');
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
