async page=>{
 const viewport={width:390,height:844};
 const context=await page.context().browser().newContext({viewport,hasTouch:true,isMobile:true,reducedMotion:'reduce'});
 const p=await context.newPage(),errors=[];
 p.on('pageerror',error=>errors.push(error.message));
 p.on('console',message=>{if(message.type()==='error')errors.push(message.text());});
 p.on('response',response=>{if(response.status()>=400)errors.push(response.url());});
 try{
  await p.goto(new URL('./',page.url()).href);
  const resume=async newActive=>{
   const save={newActive,place:'new-quest',program:['forward','forward'],executed:true,
    completed:['forest','branch','loop'],mapVisited:['workshop','river']};
   await p.evaluate(value=>localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify(value)),save);
   await p.reload();
   await p.locator('#continue').tap();
  };
  await resume('river-signals');
  const first=p.locator('[data-new-choice="0"]'),second=p.locator('[data-new-choice="1"]');
  await first.tap();
  await p.locator('#new-check').tap();
  await p.locator('#new-status',{hasText:/赤/}).waitFor();
  await second.tap();
  if(await first.getAttribute('aria-pressed')!=='false')throw Error('changing the answer retained the old choice');
  await p.locator('#new-check').tap();
  await p.locator('#new-reason',{hasText:/赤/}).waitFor();

  await resume('workshop-expressions');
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
  return {ok:errors.length===0,errors};
 }finally{await context.close();}
}
