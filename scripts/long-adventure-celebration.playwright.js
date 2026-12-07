async (page, capture = async () => {}) => {
 const url=new URL('./',page.url()).href,key='csquest-workshop-journey-story-v2';
 const finalId='workshop-lambdajourney-simple';
 const results=[];
 for(const viewport of [{width:1280,height:800},{width:1024,height:768},{width:390,height:844}]){
  const context=await page.context().browser().newContext({viewport,reducedMotion:'reduce'});
  const p=await context.newPage(),errors=[];
  p.on('pageerror',error=>errors.push(error.message));
  let stage='save';
  try{
   await p.goto(url);
   await p.evaluate(async({finalId,key})=>{
    const [{questDefinitions},{storyRegions},{climaxSteps},{travelIds}]=await Promise.all([
     import('./src/quest-registry.js'),import('./src/world-progress.js'),import('./src/story-climax.js'),import('./src/travel-map.js')]);
    const completed=[...questDefinitions.keys()].filter(id=>id!=='workshop-opening'&&id!==finalId);
    const save={place:finalId,program:['forward','forward'],executed:true,completed,mapVisited:travelIds,
     storyHeard:storyRegions,storyKaedeMet:true,storyReflectionSeen:true,storyGatheringSeen:true,
     storyClimaxHistory:climaxSteps.map(step=>step.answer),storyClimaxComplete:true,fourFestivalSeen:true};
    localStorage.setItem(key,JSON.stringify(save));
   },{finalId,key});
   await p.reload();
   await p.locator('.title-progress').getByText('2022 / 2023件').waitFor();
   await capture(p,'partial-title',viewport);
   await p.locator('#continue').click();
   stage='live completion';
   await p.locator('.custom-lab[data-quest-id="workshop-lambdajourney-simple"]').waitFor();
   await p.locator('main h1').focus();
   await p.keyboard.press('2');
   const open=p.locator('.lab-controls #open-result');
   await open.waitFor();
   await open.press('Enter');
   const success=p.locator('#success-dialog[open]');
   await success.getByText('すべての依頼を達成しました！').waitFor();
   await success.getByText('★ 精霊の工房の全依頼達成').waitFor();
   await success.locator('.record-area-complete',{hasText:'プログラミング言語の基礎'}).waitFor();
   const viewMemento=success.getByRole('button',{name:'全依頼達成の記念を見る'});
   await viewMemento.waitFor();
   await capture(p,'final-request',viewport);
   const ceremony=p.locator('#completion-ceremony[open]');
   const checkCeremony=async()=>{
    await ceremony.getByRole('heading',{name:'全依頼達成の証'}).waitFor();
    await ceremony.getByText('2023 / 2023件（100%）').waitFor();
    if(await ceremony.locator('.speech .portrait').count()!==18)throw Error('missing companion congratulations');
    if(await p.locator('dialog[open]').count()!==1)throw Error('multiple open dialogs');
    await capture(p,'ceremony',viewport);
    await ceremony.getByRole('button',{name:'閉じる',exact:true}).click();
   };
   if(viewport.width===1024){await viewMemento.click();await checkCeremony();}
   await success.getByRole('button',{name:'結果を見る'}).click();
   await p.locator('.custom-lab[data-quest-result] .lab-controls > .quest-celebration').waitFor();
   await p.locator('#lambdajourney-back').click();
   stage='ceremony';
   if(viewport.width!==1024)await checkCeremony();
   await p.reload();await p.locator('#continue').click();
   await p.locator('.regional-visual[data-hub-stage="complete"]').waitFor();
   if(await p.locator('#completion-ceremony').count())throw Error('ceremony opened twice');
   if(!await p.evaluate(key=>JSON.parse(localStorage.getItem(key)).completionCeremony==='seen',key))throw Error('ceremony was not saved');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('horizontal overflow');
   results.push({viewport,ok:!errors.length,errors});
  }catch(error){results.push({viewport,ok:false,stage,error:String(error),errors});}
  finally{await context.close();}
 }
 return {ok:results.every(result=>result.ok),results};
}
