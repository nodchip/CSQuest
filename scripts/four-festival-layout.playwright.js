async page=>{
 const results=[];
 const url=new URL('./',page.url()).href;
 for(const viewport of [{width:1280,height:800},{width:390,height:844}]){
  const context=await page.context().browser().newContext({viewport,reducedMotion:'reduce'});
  const p=await context.newPage(),errors=[];
  p.setDefaultTimeout(9000);
  p.on('pageerror',error=>errors.push(error.message));
  try{
   await p.goto(url);
   await p.evaluate(async()=>{
    const {storyRegions,worldRegionQuests}=await import('./src/world-progress.js');
    const {climaxSteps}=await import('./src/story-climax.js');
    const completed=[...new Set(storyRegions.flatMap(id=>worldRegionQuests[id].slice(0,2)))];
    completed.push('garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs');
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'four-festival',program:['forward','forward'],executed:true,completed,
     storyHeard:storyRegions,storyReflectionSeen:true,storyGatheringSeen:true,
     storyClimaxHistory:climaxSteps.map(step=>step.answer),storyClimaxComplete:true,fourFestivalSeen:true,fourFestivalFrom:'tailor',
    }));
   });
   await p.reload();
   await p.locator('#continue').click();
   const festival=p.locator('.four-festival-story');
   await festival.waitFor();
   const back=festival.getByRole('button',{name:'旅に戻る'});
   const box=await back.boundingBox();
   if(box.y+box.height>viewport.height||await festival.locator('.portrait').count()!==5)throw Error('Festival conversation or return action does not fit');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('Festival overflows horizontally');
   await back.click();
   await p.getByRole('heading',{name:'願いをかなえる仕立て屋',level:1}).waitFor();
   results.push({viewport,ok:errors.length===0,bottom:Math.round(box.y+box.height),errors});
  }catch(error){results.push({viewport,ok:false,error:String(error),errors});}
  finally{await context.close();}
 }
 return {ok:results.every(result=>result.ok),results};
}
