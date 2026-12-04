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
     'workshop-debug-trace','workshop-debug-breakpoint','workshop-debug-repair','workshop-token-rules'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'choices',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const resume=async()=>{await p.reload();await p.locator('#continue').click();};
   const open=async()=>{
    await p.locator('#workshop-open-quests').click();
    const group=p.getByRole('button',{name:/呪文の文字と文を読む/});
    for(let i=0;i<40;i++){
     if(await group.count()){await group.click();return;}
     const next=p.getByRole('button',{name:'次の種類 →'});
     if(!await next.count())break;
     await next.click();
    }
    throw Error('lifecycle group missing');
   };
   const quest=p.getByRole('button',{name:/呪文の枝を組み、計算する順番を確かめる/});
   const choice=index=>p.locator('[data-new-choice="'+index+'"]');
   const reasons=["左の差は5","埋め終えれば同じ木","その12に2を足す","括弧を別の札","8/0は左右とも数"];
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
     if(!text.includes("右の差を先に出すと3−2で1"))throw Error('missing consequence for the first wrong answer: '+text);
     checkedFirstMistake=true;
    }
   };
   const trial=async()=>{
    await p.locator('#workshop-grammar-trees-trial').click();
    if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('ledger benefits table overflow');
   };
   const report=p.locator('#workshop-grammar-trees-trial-results');
   const mustShow=async phrase=>{
    if(!(await report.innerText()).includes(phrase))throw Error('result missing '+phrase);
   };
   const answer=async indices=>{for(const index of indices)await choice(index).click();await trial();};
   await resume();await open();
   if((await quest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('quest was already complete');
   await quest.click();
   stage='compare grammar trees, derivations, and evaluation';
   await answer([0]);await mustShow('引く順を変える');await check();
   if(!(await p.locator('#new-step').innerText()).includes('1 / 5'))throw Error('ambiguous expression cleared with same result');
   await choice(0).click();
   await answer([1]);await mustShow('-(8, -(3, 2))');await check();
   await answer([2]);await mustShow('右端から');await check();
   await choice(0).focus();await p.keyboard.press('Space');await resume();
   if(await choice(0).getAttribute('aria-pressed')!=='true')throw Error('operator grammar choice not saved');
   await trial();await mustShow('<式> ::= <項>');await check();
   await answer([1]);await mustShow('計算のまとまりを残した木');await check();
   await answer([2]);await mustShow('ゼロで割るため評価エラー');await mustShow('演算に真偽値を渡せない');await check();
   if(reviewed!==reasons.length||!checkedFirstMistake)throw Error('question checks incomplete');
   await p.locator('#success-dialog[open]').waitFor();
   if(!(await p.locator('#success-dialog').innerText()).includes('抽象構文木'))throw Error('lesson missing');
   stage='ending';
   await p.keyboard.press('Escape');await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await p.locator('#open-result').click();await p.locator('#finish').click();await resume();
   const art=p.locator('img[src$="result-workshop-grammar-trees.webp"]');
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
