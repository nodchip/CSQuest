async page=>{
 const p=page;
 p.setDefaultTimeout(8000);
 try{
  const quest='workshop-steps';
  const answers=await p.evaluate(async id=>{
   const {newEntrances}=await import('./src/new-entrances.js');
   localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
    place:'new-quest',newActive:id,program:['forward','forward'],executed:true,completed:['forest','branch'],storyHeard:['workshop'],
   }));
   return newEntrances[id].scenarios.map(scenario=>scenario.answer);
  },quest);
  await p.reload();
  await p.locator('#continue').click();
  await p.locator('#new-step').focus();
  const first=p.locator('[data-new-choice]').first();
  await p.keyboard.press('1');
  if(await first.getAttribute('aria-pressed')!=='true')throw Error('Digit did not select a choice');
  await p.keyboard.press('1');
  if(await first.getAttribute('aria-pressed')!=='false')throw Error('Digit did not remove a choice');
  await p.locator('#new-step').evaluate(heading=>{
   const input=document.createElement('input');heading.after(input);
   input.setAttribute('data-probe','');
  });
  await p.locator('[data-probe]').press('1');
  await p.locator('[data-probe]').press('Enter');
  if(await first.getAttribute('aria-pressed')!=='false'||await p.locator('#new-status').textContent()!=='盤面のマスからも選べます。')throw Error('Input keys activated the game');
  await p.locator('[data-probe]').evaluate(input=>input.remove());
  for(const answer of answers){
   await p.locator('#new-step').focus();
   for(const choice of answer){
    const key=await p.locator(`[data-new-choice="${choice}"]`).getAttribute('aria-keyshortcuts');
    await p.keyboard.press(key);
   }
   await p.locator('#new-step').dispatchEvent('keydown',{key:'Enter',isComposing:true,bubbles:true});
   if(await p.locator('#new-next').isVisible())throw Error('IME Enter submitted a choice');
   await p.keyboard.press('Enter');
   await p.locator('#new-next').waitFor();
   await p.keyboard.press('Enter');
  }
  await p.locator('#success-dialog[open]').waitFor();
  if(!await p.locator('#finish').evaluate(button=>button===document.activeElement))throw Error('Result action was not focused');
  await p.keyboard.press('Enter');
  const result=p.locator('[data-quest-result="workshop-steps"]');
  await result.waitFor();
  if(await result.locator('.primary').count()!==1)throw Error('Result has competing primary buttons');
  const next=result.locator('[data-result-next]');
  const nextId=await next.getAttribute('data-result-next');
  await next.click();
  const encounter=p.locator('#accept');
  const notice=p.locator('#story-conversation-next, #unlock-continue').first();
  for(let i=0;i<5;i++){
   await encounter.or(notice).first().waitFor();
   if(await encounter.isVisible())break;
   await notice.click();
  }
  await encounter.click();
  await p.locator(`[data-quest-id="${nextId}"]`).waitFor();
  return {ok:true,nextId};
 }catch(error){return {ok:false,error:String(error)};}
}
