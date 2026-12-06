async page=>{
 const results=[];
 for(const width of [390,1280]){
  const context=await page.context().browser().newContext({viewport:{width,height:900}});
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
     'workshop-debug-repair','workshop-program-tools','workshop-grammar-trees','workshop-passing-lanterns','workshop-lantern-meanings','workshop-memory-rooms','workshop-call-frames','workshop-machine-shelves','workshop-named-methods','workshop-starting-tools','workshop-recompiling-tools','workshop-exchanged-tiles','workshop-guest-machines','workshop-shared-reductions','workshop-four-trays','workshop-three-styles','workshop-gathered-lanterns','workshop-shared-mailbox'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'choices',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const resume=async()=>{await p.reload();await p.locator('#continue').click();await p.locator('#lesson-load-status').waitFor({state:'detached'});};
   const open=async()=>{
    await p.locator('#workshop-open-quests').click();
    const group=p.getByRole('button',{name:/複数の作業を同時に進める/});
    for(let i=0;i<40;i++){
     if(await group.count()){await group.click();return;}
     const next=p.getByRole('button',{name:'次の種類 →'});
     if(!await next.count())break;
     await next.click();
    }
    throw Error('lifecycle group missing');
   };
   const quest=p.getByRole('button',{name:/二人で共有する数を一件ずつ増やす/});
   const act=action=>p.locator('[data-experiment-action="'+action+'"]').click();
   const play=async actions=>{for(const action of actions)await act(action);};
   const check=async()=>{
    await p.locator('#new-check').click();
    await p.locator('#new-next').click();
   };
   const lost=['A:read','B:read','A:write','B:write'];
   await resume();await open();await quest.click();
   await p.locator('[data-experiment-action="A:read"]').waitFor();
   stage='compare schedules and resume an unfinished attempt';
   if(await p.locator('#new-check').count())throw Error('untried scene can advance');
   await play(['A:read','A:write','B:read','B:write']);
   if(await p.locator('#new-check').count())throw Error('serial changes did not demonstrate a loss');
   await p.locator('#experiment-reset').click();
   await play(lost);await check();
   await act('A:add');await resume();
   if(!(await p.locator('#experiment-status').innerText()).includes('Aが「1」'))throw Error('lost saved observation');
   await act('B:add');await check();
   stage='share one key and compare the two ways to update';
   await play(['A:lock','A:read','B:lock']);
   if(!(await p.locator('#experiment-status').innerText()).includes('Aが鍵を持っています'))throw Error('the second worker took the key');
   await play(['A:write','A:unlock','B:lock','B:read','B:write','B:unlock']);await check();
   await play([...lost,'clear','A:add','B:add']);await check();
   if(!(await p.locator('#success-dialog').innerText()).includes('原子性'))throw Error('lesson missing');
   stage='ending';
   await p.keyboard.press('Escape');await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await p.locator('#open-result').click();await p.locator('#finish').click();await resume();
   const art=p.locator('img[src$="result-workshop-shared-counter.webp"]');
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
