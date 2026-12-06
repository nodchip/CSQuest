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
     'workshop-debug-repair','workshop-grammar-trees','workshop-typed-lanterns','workshop-program-tools','workshop-name-boxes','workshop-binding-paths','workshop-shared-lanterns','workshop-stored-steps','workshop-lantern-procedures','workshop-module-boundaries','workshop-passing-lanterns','workshop-lantern-meanings'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'choices',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const resume=async()=>{await p.reload();await p.locator('#continue').click();};
   const open=async()=>{
    await p.locator('#workshop-open-quests').click();
    const group=p.getByRole('button',{name:/巻物を別の道具に渡す/});
    for(let i=0;i<40;i++){
     if(await group.count()){await group.click();return;}
     const next=p.getByRole('button',{name:'次の種類 →'});
     if(!await next.count())break;
     await next.click();
    }
    throw Error('lifecycle group missing');
   };
   const quest=p.getByRole('button',{name:/名前の札を木の枝へ届け、答えの種類を調べる/});
   const choice=index=>p.locator('[data-new-choice="'+index+'"]');
   const reasons=["宣言の一覧を渡す","左の値の種類を決め","上の枝の結果","その場所から使える名前の種類"];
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
     if(!text.includes("xの種類だけを結果に書く"))throw Error('missing consequence for the first wrong answer: '+text);
     checkedFirstMistake=true;
    }
   };
   const trial=async()=>{
    await p.locator('#workshop-attribute-trees-trial').click();
    if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('ledger benefits table overflow');
   };
   const report=p.locator('#workshop-attribute-trees-trial-results');
   const mustShow=async phrase=>{
    if(!(await report.innerText()).includes(phrase))throw Error('result missing '+phrase);
   };
   const answer=async indices=>{for(const index of indices)await choice(index).click();await trial();};
   await resume();await open();
   if((await quest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('quest was already complete');
   await quest.click();
   stage='evaluate inherited environment and synthesized type in dependency order';
   await answer([1]);await mustShow('そのまま結果にはできません');await check();
   if(!(await p.locator('#new-step').innerText()).includes('1 / 4'))throw Error('declared type copied without inspecting children');
   await choice(1).click();await answer([0]);await mustShow('Expr.env');await check();
   await answer([2]);await mustShow('宣言がない x');await check();
   await answer([0,1,3]);await mustShow('子が型を返せる');await check();
   if(!(await p.locator('#new-step').innerText()).includes('3 / 4'))throw Error('invalid attribute dependency order');
   for(const index of [0,1,3])await choice(index).click();
   await choice(1).focus();await p.keyboard.press('Space');await resume();
   if(await choice(1).getAttribute('aria-pressed')!=='true')throw Error('attribute order not saved');
   await answer([3,0]);
   await p.locator('.task-visual').getByRole('columnheader',{name:'合成した属性'}).waitFor();
   await check();
   await answer([1]);await mustShow('限られた文脈依存');await check();
   if(reviewed!==reasons.length||!checkedFirstMistake)throw Error('question checks incomplete');
   await p.locator('#success-dialog[open]').waitFor();
   if(!(await p.locator('#success-dialog').innerText()).includes('属性文法'))throw Error('lesson missing');
   stage='ending';
   await p.keyboard.press('Escape');await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await p.locator('#open-result').click();await p.locator('#finish').click();await resume();
   const art=p.locator('img[src$="result-workshop-attribute-trees.webp"]');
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
