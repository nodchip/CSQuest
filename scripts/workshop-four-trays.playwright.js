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
     'workshop-debug-repair','workshop-program-tools','workshop-grammar-trees','workshop-passing-lanterns','workshop-lantern-meanings','workshop-shared-reductions'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'choices',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const resume=async()=>{await p.reload();await p.locator('#continue').click();};
   const open=async()=>{
    await p.locator('#workshop-open-quests').click();
    const group=p.getByRole('button',{name:/計算の枝を共有する/});
    for(let i=0;i<40;i++){
     if(await group.count()){await group.click();return;}
     const next=p.getByRole('button',{name:'次の種類 →'});
     if(!await next.count())break;
     await next.click();
    }
    throw Error('lifecycle group missing');
   };
   const quest=p.getByRole('button',{name:/覚えた数をあとで使う道具を、四つの皿で動かす/});
   const choice=index=>p.locator('[data-new-choice="'+index+'"]');
   const reasons=["三枚をDに預け","保つと、後から渡した","後からxを読む手段"];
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
     if(!text.includes("次に実行する命令を取り出せません"))throw Error('missing consequence for the first wrong answer: '+text);
     checkedFirstMistake=true;
    }
   };
   const trial=async()=>{
    await p.locator('#workshop-four-trays-trial').click();
    if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('ledger benefits table overflow');
   };
   const report=p.locator('#workshop-four-trays-trial-results');
   const mustShow=async phrase=>{
    if(!(await report.innerText()).includes(phrase))throw Error('result missing '+phrase);
   };
   const answer=async indices=>{for(const index of indices)await choice(index).click();await trial();};
   await resume();await open();
   if((await quest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('quest was already complete');
   await quest.click();
   stage='follow SECD stacks, closure calls, returns, and reachable environments';
   await answer([0]);await mustShow('仕事を頼んだ場所の状態');await check();
   if(!(await p.locator('#new-step').innerText()).includes('1 / 3'))throw Error('dump state misunderstood');
   await choice(0).click();await answer([1]);await mustShow('D（ダンプ）');await check();
   await answer([0,2,3]);await mustShow('先にxを持つ');await check();
   if(!(await p.locator('#new-step').innerText()).includes('2 / 3'))throw Error('nested SECD call order accepted prematurely');
   for(const index of [0,2,3])await choice(index).click();
   await choice(2).focus();await p.keyboard.press('Space');await resume();
   if(await choice(2).getAttribute('aria-pressed')!=='true')throw Error('SECD sequence not saved');
   await answer([0,3]);await mustShow('LD x を E1 から読む');await mustShow('STOP');await check();
   await answer([2]);await mustShow('回収候補');await mustShow('E1、E2');await check();
   if(reviewed!==reasons.length||!checkedFirstMistake)throw Error('question checks incomplete');
   await p.locator('#success-dialog[open]').waitFor();
   if(!(await p.locator('#success-dialog').innerText()).includes('SECD'))throw Error('lesson missing');
   stage='ending';
   await p.keyboard.press('Escape');await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await p.locator('#open-result').click();await p.locator('#finish').click();await resume();
   const art=p.locator('img[src$="result-workshop-four-trays.webp"]');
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
