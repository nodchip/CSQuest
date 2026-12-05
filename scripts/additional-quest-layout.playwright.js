async page=>{
 const results=[];
 const url=new URL('./',page.url()).href;
 const quests=['harbor-work-span','valley-query-cards','valley-transaction-rules','forge-realtime-energy'];
 for(const viewport of [{width:1280,height:800},{width:390,height:844}]){
  const context=await page.context().browser().newContext({viewport,reducedMotion:'reduce'});
  const p=await context.newPage(),errors=[],measured=[];
  p.setDefaultTimeout(7500);
  p.on('pageerror',error=>errors.push(error.message));
  let quest;
  try{
   await p.goto(url);
   for(quest of quests){
    await p.evaluate(id=>localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'new-quest',newActive:id,program:['forward','forward'],executed:true,completed:[],
    })),quest);
    await p.reload();
    await p.locator('#continue').click();
    const panel=p.locator('.additional-quest');
    await panel.waitFor();
    const layout=await panel.evaluate(node=>{
     const left=node.querySelector('.task-visual').getBoundingClientRect();
     const right=node.querySelector('.task-controls').getBoundingClientRect();
     const check=node.querySelector('.task-controls .primary').getBoundingClientRect();
     const progress=node.querySelector('.new-quest-progress progress');
     return {left:left.left,right:right.left,bottom:check.bottom,
      progressMax:progress.max,overflow:document.documentElement.scrollWidth>document.documentElement.clientWidth};
    });
    if(layout.overflow||layout.progressMax<2)throw Error(JSON.stringify(layout));
    if(viewport.width===1280&&(layout.left>=layout.right||layout.bottom>viewport.height))throw Error(JSON.stringify(layout));
    const run=panel.locator('[data-experiment-action="run"]');
    if(await run.count()){
     await run.click();
     await panel.locator('#experiment-status').waitFor();
    }else{
     await panel.locator('[data-new-choice], [data-group-choice]').first().click();
     await panel.locator('#new-check').click();
     await panel.locator('#new-status:visible, .task-review:visible').first().waitFor();
    }
    measured.push({quest,bottom:Math.round(layout.bottom)});
   }
   results.push({viewport,ok:errors.length===0,measured,errors});
  }catch(error){results.push({viewport,ok:false,quest,error:error.message,measured,errors});}
  finally{await context.close();}
 }
 return {ok:results.every(result=>result.ok),results};
}
