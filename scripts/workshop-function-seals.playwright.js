async page=>{
 const results=[];
 for(const width of [390,1280]){
  const context=await page.context().browser().newContext({viewport:{width,height:width===1280?800:844}});
  const p=await context.newPage(),errors=[];
  p.on('pageerror',error=>errors.push(String(error)));
  try{
   await p.goto(new URL('./',page.url()).href);
   await p.evaluate(()=>{
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'choices',program:['forward','forward'],executed:true,completed:['workshop-recursion-choice','workshop-pure-lists'],
    }));
   });
   const click=selector=>p.locator(selector).click({timeout:8000});
   const resume=async()=>{await p.reload();await click('#continue');};
   const choice=index=>p.locator('[data-new-choice="'+index+'"]');
   const choose=async indices=>{for(const index of indices)await choice(index).click();};
   const reasons=["2×2＝4","4、8、6","後から書いた太陽","8個"];
   let reviewed=0, checkedFirstMistake=false;
   const check=async()=>{
    await p.locator('#new-check').click();
    const reason=p.locator('#new-reason');
    if(await reason.isVisible()){
     const text=await reason.innerText();
     if(!text.includes(reasons[reviewed]))throw Error('missing explanation '+reasons[reviewed]+': '+text);
     reviewed++;
     await p.keyboard.press('Enter');
    }else if(!checkedFirstMistake){
     const text=await p.locator('#new-status').innerText();
     if(!text.includes("目標より1少なくなります"))throw Error('missing consequence for the first wrong answer: '+text);
     checkedFirstMistake=true;
    }
   };
   const trial=()=>click('#workshop-function-seals-trial');
   const report=p.locator('#workshop-function-seals-trial-results');
   const quest=p.locator('[data-board-quest="workshop-function-seals"]');
   const open=async()=>{
    await click('#workshop-open-quests');
    if(!await quest.count()){
     const group=p.getByRole('button',{name:/工房の近くを手伝う/});
     while(!await group.count()){
      const next=p.getByRole('button',{name:'次の種類 →'});
      if(!await next.count())throw Error('workshop quest group missing');
      await next.click();
     }
     await group.click();
    }
    if(!await quest.isVisible())await p.locator('details.quest-nav-practice > summary').click();
    await quest.waitFor();
   };
   const claim=async(...expected)=>{
    const text=await report.innerText();
    for(const phrase of expected)if(!text.includes(phrase))throw Error('missing report text: '+phrase);
   };
   await resume();await open();await quest.click();
   await choose([0]);await p.locator('#workshop-function-seals-trial').focus();await p.keyboard.press('Space');
   if(!await report.locator('h4').evaluate(heading=>heading===document.activeElement))throw Error('trial heading not focused');
   await claim('元の数1からは3、元の数3からは7');await check();
   if(!(await p.locator('#new-step').innerText()).includes('1 / 4'))throw Error('reversed composition accepted');
   await choose([0,1]);await trial();await claim('元の数1からは4、元の数3からは8');await check();
   await choose([0]);await trial();await claim('元の数は 1・3・2','4・8・6','1・9・4');await check();
   await choose([1]);await trial();
   const moon=report.getByRole('button',{name:'月の札を押す'});
   const notice=report.getByRole('status');
   if(await notice.innerText()!=='まだ札を押していません。')throw Error('callback invoked before the button was pressed');
   await moon.click();
   if(!(await notice.innerText()).includes('太陽の案内を表示'))throw Error('shared variable result missing');
   await check();
   if(!(await p.locator('#new-step').innerText()).includes('3 / 4'))throw Error('shared title accepted for all three signs');
   await choose([1,2]);await resume();
   if(await choice(2).getAttribute('aria-pressed')!=='true')throw Error('callback setup not restored');
   await trial();await moon.focus();await p.keyboard.press('Space');
   if(!(await notice.innerText()).includes('月の案内を表示'))throw Error('wrong captured value for the moon');
   const star=report.getByRole('button',{name:'星の札を押す'});
   await star.focus();await p.keyboard.press('Enter');
   if(!(await notice.innerText()).includes('星の案内を表示'))throw Error('wrong captured value for the star');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('callback example overflow');
   await check();
   await choose([0]);await trial();await claim('水辺が8、庭が5','水辺の合計は9 に変わります');await check();
   if(!(await p.locator('#new-step').innerText()).includes('4 / 4'))throw Error('unnecessary setter accepted');
   await choose([0,1]);await trial();await claim('来訪者は基準を変えられません','合計は8 のまま');await check();
   if(reviewed!==reasons.length||!checkedFirstMistake)throw Error('question checks incomplete');
   await p.locator('#success-dialog[open]').waitFor();
   if(!(await p.locator('#success-dialog').innerText()).includes('高階関数'))throw Error('lesson missing');
   await p.keyboard.press('Escape');await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await click('#open-result');await click('#finish');await resume();
   const art=p.locator('img[src$="result-workshop-function-seals.webp"]');
   await art.evaluate(img=>img.decode());
   if(await art.evaluate(img=>img.naturalWidth)<1000)throw Error('ending art missing');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('horizontal overflow');
   if(await p.locator('#new-back').innerText()!=='精霊の工房へ戻る')throw Error('incorrect region return');
   await click('#new-back');await open();
   if(!(await quest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion missing');
   results.push({width,ok:errors.length===0,errors});
  }catch(error){results.push({width,ok:false,error:String(error),errors});}
  finally{await context.close();}
 }
 return {ok:results.every(result=>result.ok),results};
}
