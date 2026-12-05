async page=>{
 const results=[];
 const quests=[
  {id:'tower-forward',place:'tower-gate-quest',active:'towerGateActive',key:'tg',actor:'alto',actions:['A:west','B:east','C:west']},
  {id:'gate-access',place:'tower-gate-quest',active:'towerGateActive',key:'tg',actor:'shino',actions:['cycle:ren','cycle:yuno','cycle:yuno','check']},
  {id:'forge-cpu',place:'forge-station-quest',active:'forgeStationActive',key:'fs',actor:'akari',actions:['fetch','decode','execute','fetch','decode','execute']},
  {id:'station-fcfs',place:'forge-station-quest',active:'forgeStationActive',key:'fs',actor:'haru',actions:['B','C','A']},
 ];
 const url=new URL('./',page.url()).href;
 for(const viewport of [{width:1280,height:800},{width:390,height:844}]){
  const context=await page.context().browser().newContext({viewport,reducedMotion:'reduce'});
  const p=await context.newPage(),errors=[];
  p.setDefaultTimeout(9000);
  p.on('pageerror',error=>errors.push(error.message));
  let stage='title';
  try{
   await p.goto(url);
   const seed=await p.evaluate(async()=>{
    const {storyRegions,worldRegionQuests}=await import('./src/world-progress.js');
    const {climaxSteps}=await import('./src/story-climax.js');
    const completed=[...new Set(storyRegions.flatMap(id=>worldRegionQuests[id].slice(0,2)))];
    completed.push('garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing',
     'guide-needs','guide-signs','guide-requirements-interview','guide-requirements-story');
    return {program:['forward','forward'],executed:true,completed,storyHeard:storyRegions,
     storyClimaxHistory:climaxSteps.map(step=>step.answer),storyClimaxComplete:true};
   });
   const click=selector=>p.locator(selector).click();
   const load=async record=>{
    await p.evaluate(save=>localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify(save)),{...seed,...record});
    await p.reload();await click('#continue');await p.locator('#continue').waitFor({state:'detached'});
   };
   const checkPortrait=async locator=>{
    await locator.waitFor();
    return locator.evaluate(async portrait=>{
     const box=portrait.getBoundingClientRect(),style=getComputedStyle(portrait);
     const url=style.backgroundImage.match(/^url\(["']?(.*?)["']?\)$/)?.[1];
     if(!url)return false;
     const image=new Image();image.src=url;await image.decode();
     return box.width>=25&&Math.abs(box.width-box.height)<1&&image.naturalWidth>0;
    });
   };
   for(const size of ['normal','large','extra-large']){
    stage=size;
    await click('#settings');
    await p.locator('#size').selectOption(size);
    await p.locator('.settings-dialog').getByRole('button',{name:'設定を閉じる'}).click();
    for(const quest of quests){
     stage=size+' / '+quest.id;
     await load({place:quest.place,[quest.active]:quest.id});
     if(await p.locator('html').getAttribute('data-size')!==size)throw Error('text setting was not restored');
     for(const action of quest.actions){
      await click('[data-'+quest.key+'-action="'+action+'"]');
      if(await p.locator('#new-next').isVisible())await click('#new-next');
     }
     await click('#open-result');
     const modal=p.locator('#success-dialog[open]');
     await modal.waitFor();
     if(await modal.locator('.speech').count()!==2||
        !await checkPortrait(modal.locator('.speech .portrait.'+quest.actor))||
        !await checkPortrait(modal.locator('.speech .portrait.nono')))throw Error('missing character speech or image');
     if(!(await modal.locator('.speech .dialogue').last().innerText()).includes('やったね！'))throw Error('the second line is missing');
     const scroll=await modal.evaluate(dialog=>{
      const box=dialog.getBoundingClientRect();
      const close=dialog.querySelector('.adventure-modal-close');
      dialog.scrollTop=dialog.scrollHeight;
      const closeBox=close.getBoundingClientRect();
      return {clipped:box.left<0||box.right>innerWidth||box.top<0||box.bottom>innerHeight||
       dialog.scrollWidth>dialog.clientWidth+1||closeBox.top<box.top||closeBox.bottom>box.bottom,
       bottom:dialog.scrollTop};
     });
     if(scroll.clipped)throw Error('the enlarged dialog, text, or close button is clipped');
     await modal.locator('.adventure-modal-close').click();
     await modal.waitFor({state:'hidden'});
     await p.waitForFunction(()=>document.activeElement.id==='open-result');
     await click('#open-result');await click('#finish');
     const result=p.locator('[data-quest-result="'+quest.id+'"]');
     if(!await checkPortrait(result.locator('.speech .portrait.'+quest.actor)))throw Error('the result screen lost its speaker');
    }
   }
   stage='journal';
   await click('#settings');await p.locator('#size').selectOption('normal');
   await p.locator('.settings-dialog').getByRole('button',{name:'設定を閉じる'}).click();
   await load({place:'choices',completed:['forest','branch'],storyClimaxComplete:false,
    storyClimaxHistory:[],storyHeard:['workshop'],storyKaedeMet:true});
   const journal=p.locator('.travel-journal');
   if(!await checkPortrait(journal.locator('.travel-journal-reaction .portrait.lira')))throw Error('regional completion reaction is missing');
   for(const actor of ['nono','kaede']){
    await journal.locator('[data-companion="'+actor+'"]').click();
    if(!await checkPortrait(journal.locator('.travel-journal-advice .portrait.'+actor)))throw Error('journal did not show the selected companion');
   }
   if(viewport.width===1280){
    await p.evaluate(()=>scrollTo(0,0));
    const bounds=await journal.boundingBox();
    if(bounds.y<0||bounds.y+bounds.height>800)throw Error('the journal does not fit in the first view');
   }
   stage='requirements';
   await load({place:'guide-requirements-agreement'});
   const voices=p.locator('.requirements-voices');
   await voices.locator('.speech').first().waitFor();
   if(await voices.locator('.speech').count()!==2)throw Error('the opening voices are missing');
   await click('[data-requirements-action="question:records"]');
   await click('[data-requirements-action="question:viewers"]');
   const speakers=voices.locator('.dialogue strong');
   if((await speakers.allTextContents()).join(',')!=='ミナ,レン,マルタ,ミナ,レン')throw Error('the two people do not have separate speech bubbles');
   if(!await checkPortrait(voices.locator('.portrait.marta')))throw Error('the requirements facilitator is missing');
   results.push({viewport,ok:errors.length===0,errors});
  }catch(error){
   results.push({viewport,ok:false,stage,error:String(error),heading:await p.locator('h1,h2').allTextContents(),errors});
  }finally{await context.close();}
 }
 return {ok:results.every(result=>result.ok),results};
}
