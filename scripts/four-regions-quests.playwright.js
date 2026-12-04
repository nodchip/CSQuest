async page=>{
 const results=[];
 for(const width of [390,1280]){
  const context=await page.context().browser().newContext({viewport:{width,height:width===390?844:800}});
  const p=await context.newPage(),errors=[];
  p.on('pageerror',error=>errors.push(String(error)));
  let stage='fixture';
  try{
   await p.goto(new URL('./',page.url()).href);
   const {fixture,quests}=await p.evaluate(async()=>{
    const {storyRegions,worldRegionQuests}=await import('./src/world-progress.js');
    const {climaxSteps}=await import('./src/story-climax.js');
    const {fourQuests}=await import('./src/four-regions.js');
    const completed=storyRegions.flatMap(region=>worldRegionQuests[region].slice(0,2));
    completed.push('garden-sets','garden-combinations','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs');
    return {
     fixture:{place:'four-quest',program:['forward','forward'],executed:true,
      completed:[...new Set(completed)],storyClimaxHistory:climaxSteps.map(scene=>scene.answer),storyClimaxComplete:true},
     quests:Object.entries(fourQuests).filter(([id])=>id!=='garden-logic').map(([id,{scenarios}])=>({
      id,scenarios:scenarios.map(scene=>({answer:scene.answer,feedback:scene.choiceFeedback,grouped:Boolean(scene.choiceGroups)}))
     }))
    };
   });
   const click=selector=>p.locator(selector).click({timeout:8000});
   const resume=async()=>{await p.reload();await click('#continue');};
   const check=async()=>{
    await click('#four-check');
    const text=await p.locator('#new-reason').innerText();
    if(!text.startsWith('正解。')||text.length<=3)throw Error('Missing correct answer explanation');
    if(!await p.evaluate(()=>document.activeElement.id==='new-next'))throw Error('Missing focus on Next');
    await p.keyboard.press('Enter');
   };
   for(const {id,scenarios} of quests){
    stage=id;
    await p.evaluate(save=>localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify(save)),{...fixture,fourActive:id});
    await resume();
    for(const [index,scene] of scenarios.entries()){
     stage=`${id} ${index+1}`;
     const selector=n=>scene.grouped?`[data-group-choice="${n}"]`:`[data-four-choice="${n}"]`;
     const choose=async n=>scene.grouped?p.locator(selector(n)).check():click(selector(n));
     const wrong=Object.keys(scene.feedback)[0];
     await choose(wrong);await click('#four-check');
     if(!(await p.locator('#four-status').innerText()).includes(scene.feedback[wrong]))throw Error('Wrong card did not get its own explanation');
     if(!scene.grouped)await choose(wrong);
     const [first,...remaining]=scene.answer;
     await choose(first);
     if(index===0){
      await resume();
      const kept=scene.grouped?await p.locator(selector(first)).isChecked():await p.locator(selector(first)).getAttribute('aria-pressed')==='true';
      if(!kept)throw Error('Selection was lost after reloading');
     }
     for(const option of remaining)await choose(option);
     await check();
     if(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth))throw Error('Horizontal overflow');
    }
    await p.locator('#success-dialog[open]').waitFor();
    await click('#review');await click('#open-result');await click('#finish');
   }
   results.push({width,ok:errors.length===0,quests:quests.length,errors});
  }catch(error){results.push({width,ok:false,stage,error:String(error),errors});}
  finally{await context.close();}
 }
 return {ok:results.every(result=>result.ok),results};
}
