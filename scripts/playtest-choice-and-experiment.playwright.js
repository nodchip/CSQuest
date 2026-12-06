async page=>{
 const viewport={width:390,height:844};
 const context=await page.context().browser().newContext({viewport,hasTouch:true,isMobile:true,reducedMotion:'reduce'});
 const p=await context.newPage(),errors=[];
 p.on('pageerror',error=>errors.push(error.message));
 p.on('console',message=>{if(message.type()==='error')errors.push(message.text());});
 p.on('response',response=>{if(response.status()>=400)errors.push(response.url());});
 try{
  await p.goto(new URL('./',page.url()).href);
  const resume=async properties=>{
   const save={place:'new-quest',program:['forward','forward'],executed:true,
    completed:['forest','branch','loop'],mapVisited:['workshop','river'],...properties};
   await p.evaluate(value=>localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify(value)),save);
   await p.reload();
   await p.locator('#continue').tap();
  };
  await resume({newActive:'river-signals'});
  const first=p.locator('[data-new-choice="0"]'),second=p.locator('[data-new-choice="1"]');
  await first.tap();
  await p.locator('#new-check').tap();
  await p.locator('#new-status',{hasText:/赤/}).waitFor();
  await second.tap();
  if(await first.getAttribute('aria-pressed')!=='false')throw Error('changing the answer retained the old choice');
  await p.locator('#new-check').tap();
  await p.locator('#new-reason',{hasText:/赤/}).waitFor();

  await resume({newActive:'workshop-expressions'});
  const action=id=>p.locator(`[data-experiment-action="${id}"]`);
  const run=action('run'),jump=p.locator('#experiment-feedback-jump');
  const visibleInViewport=element=>element.evaluate(node=>{
   const box=node.getBoundingClientRect();
   return box.top>=0&&box.bottom<=innerHeight;
  });
  await action('oil:5').tap();
  await action('add:3').tap();
  if(!await jump.isDisabled())throw Error('result shortcut was enabled before a trial');
  const before=await run.boundingBox();
  await run.tap();
  if(!await jump.isEnabled()||!await visibleInViewport(jump))throw Error('the trial result has no visible shortcut');
  const after=await run.boundingBox();
  if(Math.abs(before.x-after.x)>2||Math.abs(before.y-after.y)>2)throw Error('the run button moved after trying');
  await jump.tap();
  const result=p.locator('#experiment-status',{hasText:/8本/});
  await result.waitFor();
  if(!await visibleInViewport(result)||!await result.evaluate(node=>node===document.activeElement)){
   throw Error('the shortcut did not reveal and focus the result');
  }

  const garden=await p.evaluate(async ()=>{
   const [{storyRegions,worldRegionQuests},{climaxSteps}]=await Promise.all([
    import('./src/world-progress.js'),import('./src/story-climax.js'),
   ]);
   const completed=[...new Set([...storyRegions.flatMap(id=>worldRegionQuests[id].slice(0,2)),
    'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs'])];
   return {place:'garden-depth-painter',completed,storyClimaxComplete:true,
    storyClimaxHistory:climaxSteps.map(step=>step.answer)};
  });
  await resume(garden);
  const near=p.locator('[data-depth-action="draw:near"]');
  const position=async()=>{
   return near.evaluate(node=>{const {x,y}=node.getBoundingClientRect();return [x+scrollX,y+scrollY];});
  };
  const [left,top]=await position();
  const wrong=p.locator('[data-depth-action="draw:far"]');
  for(let i=0;i<2;i++){
   await wrong.tap();
   const status=p.locator('#depth-status',{hasText:/青の灯り/});
   await status.waitFor();
   if(!await visibleInViewport(status))throw Error('the focused lab feedback is below the screen');
   const [x,y]=await position();
   if(Math.abs(x-left)>2||Math.abs(y-top)>2)throw Error('the drawing button moved after an error');
  }

  await p.setViewportSize({width:1280,height:800});
  await resume({place:'mid-quest',midActive:'archive-filter'});
  const book=p.locator('[data-mid-action="book"]'),check=p.locator('[data-mid-action="test"]');
  await book.click();
  await check.scrollIntoViewIfNeeded();
  const coordinate=()=>check.evaluate(node=>{const {x,y}=node.getBoundingClientRect();return [x+scrollX,y+scrollY];});
  const [checkLeft,checkTop]=await coordinate();
  await check.click();
  const report=p.locator('#mid-trial-result',{hasText:/森の絵本/});
  await report.waitFor();
  if(!await visibleInViewport(report)||!await report.evaluate(node=>node===document.activeElement)){
   throw Error('the archive trial result stayed out of view');
  }
  const [checkX,checkY]=await coordinate();
  if(Math.abs(checkX-checkLeft)>2||Math.abs(checkY-checkTop)>2)throw Error('the archive check button moved');
  return {ok:errors.length===0,errors};
 }finally{await context.close();}
}
