async page=>{
 const runs=[];
 for(const viewport of [{width:1280,height:800},{width:390,height:844}]){
  for(const reducedMotion of ['no-preference','reduce']){
   const context=await page.context().browser().newContext({viewport,reducedMotion});
   const p=await context.newPage();
   const errors=[];
   p.on('pageerror',error=>errors.push(error.message));
   try{
    await p.goto(new URL('./',page.url()).href);
    const dismiss=async()=>{
     const next=p.locator('#story-conversation-next, #unlock-continue').first();
     while(await next.isVisible())await next.click();
    };
    const click=async selector=>{await dismiss();await p.locator(selector).click();};
    const add=async(...commands)=>{for(const cmd of commands)await click('[data-command='+cmd+']');};
    const bottom=selector=>p.locator(selector).first().evaluate(node=>Math.ceil(node.getBoundingClientRect().bottom));
    const verify=async(value,message)=>{if(!await value)throw Error(message);};
    const verifyPathReview=async()=>{
     const open=p.locator('.step-controls .step-feedback-slot #open-result');
     await open.waitFor();
     await verify(open.evaluate(node=>node===document.activeElement),'result button did not receive focus');
     await verify(await p.locator('.step-view :is(#open-result,#new-next,.task-review,button)').count()===0,'the board contains progression controls');
     if(viewport.width>=760){
      await p.evaluate(()=>scrollTo(0,0));
      const bounds=await p.evaluate(()=>['.step-view','#execute','#open-result'].map(selector=>{
       const {top,right,bottom,left}=document.querySelector(selector).getBoundingClientRect();
       return {top,right,bottom,left};
      }));
      await verify(bounds[1].left>=bounds[0].right&&bounds[2].left>=bounds[0].right,'the controls and result are not to the right');
      await verify(bounds.every(({top,bottom})=>top>=0&&bottom<=viewport.height),'the board, execute and result buttons do not fit: '+JSON.stringify(bounds));
     }
    };
    await click('#new');await click('#next');await click('#accept');

    await add('right','forward');
    await p.locator('.step-board').evaluate(board=>{
     window.sawStepAnimation=false;
     new MutationObserver(records=>{
      if(board.classList.contains('step-playing')||records.some(record=>record.oldValue?.split(' ').includes('step-playing'))){
       window.sawStepAnimation=true;
      }
     }).observe(board,{attributes:true,attributeFilter:['class'],attributeOldValue:true});
    });
    await click('#execute');
    if(reducedMotion==='no-preference')await p.locator('.step-board.step-playing .step-actor[data-direction="2"]').waitFor();
    await p.locator('.step-feedback h3').waitFor();
    await verify(await p.locator('.step-controls .step-feedback-slot h3').count()===1,'the failure is outside the controls');
    await verify(await p.evaluate(()=>window.sawStepAnimation)===(reducedMotion==='no-preference'),'motion does not match the device preference');
    await verify(p.locator('.step-blocked').count(),'wall contact is missing from the result');
    await verify(!(await p.locator('.step-playing').count()),'motion did not finish');
    await p.evaluate(()=>scrollTo(0,0));
    const failureBottom=await bottom('#execute');
    await verify(failureBottom<=viewport.height,'failure pushes the execute button below the viewport');
    await click('[data-remove="1"]');await click('[data-remove="0"]');
    await add('forward','forward');
    await click('#execute');
    if(reducedMotion==='no-preference'){
     await p.locator('.step-board.step-playing .step-actor[style*="--step-x: 1"]').waitFor();
     await p.locator('.step-board.step-playing .step-goal.step-reached').waitFor();
    }
    await verifyPathReview();await click('#open-result');
    await click('#review');
    await verify(p.locator('.step-visited').count(),'the route is missing after achievement');
    await click('#open-result');await click('#return');await click('#back');

    await click('#workshop-open-quests');
    await click('[data-board-quest="forest"]');
    await click('#forest-accept');
    await add('forward','right','forward');
    const forestBottom=await bottom('#execute');
    await click('#execute');
    await verifyPathReview();await click('#open-result');
    await click('#return');await click('#back');
    const workshopQuest=async id=>{
     await click('#workshop-open-quests');
     const target=p.locator('[data-board-quest="'+id+'"]');
     if(!await target.count())await p.getByRole('button',{name:/工房の近くを手伝う/}).click();
     if(!await target.isVisible())await click('.quest-nav-practice > summary');
     await target.click();
    };
    for(const [id,commands] of [['branch',['forward','ifWall','forward']],['loop',['twice','right','twice']]]){
     await workshopQuest(id);await click('#accept');await add(...commands);
     await click('#execute');await verifyPathReview();await click('#open-result');await click('#return');await click('#back');
    }
    await workshopQuest('workshop-steps');
    await click('#step-preview');
    await p.locator('.step-activity-preview .step-visited').first().waitFor();
    await p.locator('#step-preview:not(:disabled)').waitFor();
    await verify(p.locator('.step-activity-preview .step-actor[data-direction="2"]').count(),'preview did not finish facing south');
    await click('[data-new-choice="1"]');await click('#new-check');await click('#new-next');await click('#step-preview');
    await p.locator('#step-preview:not(:disabled)').waitFor();
    await verify(p.locator('.step-activity-preview .step-actor[data-direction="3"]').count(),'second preview did not turn west');
    await click('#new-back');
    await workshopQuest('workshop-expressions');
    await p.locator('[data-quest-id="workshop-expressions"] > h2').waitFor();
    await verify(!(await p.locator('[data-quest-id="workshop-expressions"] > h2').textContent()).includes('。。'),'goal repeats a full stop');
    await click('#new-back');
    await click('#travel');
    if(await p.locator('#travel-close').isVisible())await click('#travel-close');
    await click('[data-travel-place="river"]');await click('#travel-depart');
    await click('#river-open-quests');
    if(!await p.locator('[data-board-quest="river"]').count()){
     await p.locator('.quest-nav-list > button').first().click();
    }
    await click('[data-board-quest="river"]');await click('#accept');
    await add('forward','ifWall','forward');
    const riverBottom=await bottom('#execute');
    await click('#execute');await verifyPathReview();await click('#open-result');await click('#review');
    await verify(await p.locator('.step-goal.step-reached').count()===2,'both water levels must show their separate routes');
    await verify(errors.length===0,errors.join(' / '));
    runs.push({viewport,reducedMotion,failureBottom,forestBottom,riverBottom});
   }finally{
    await context.close();
   }
  }
 }
 return {ok:true,runs};
}
