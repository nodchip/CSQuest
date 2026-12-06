async page=>{
 const results=[];
 for(const width of [390,1280]){
  const context=await page.context().browser().newContext({viewport:{width,height:width===390?844:800}});
  const p=await context.newPage(),errors=[];
  p.on('pageerror',error=>errors.push(String(error)));
  try{
   await p.goto(new URL('./',page.url()).href);
   await p.evaluate(()=>{
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'choices',program:['forward','forward'],executed:true,completed:['workshop-recursion-choice'],
    }));
   });
   const click=selector=>p.locator(selector).click({timeout:8000});
   const resume=async()=>{await p.reload();await click('#continue');};
   const choice=index=>p.locator('[data-new-choice="'+index+'"]');
   const choose=async indices=>{for(const index of indices)await choice(index).click();};
   const check=async()=>{
    await click('#new-check');
    const review=p.locator('#new-next:visible');
    if(await review.count())await review.click();
   };
   const trial=()=>click('#workshop-pure-lists-trial');
   const report=p.locator('#workshop-pure-lists-trial-results');
   const title='花の記録を残しながら新しい札を作る';
   const find=async(completed=false)=>{
    await p.locator('.open-quest-board').click({timeout:8000});
    await p.locator('#quest-board-name').fill(title);
    if(completed)await p.locator('#quest-board-completed').check();
    return p.locator('.quest-board-row').filter({hasText:title});
   };
   const claim=async(...expected)=>{
    const text=await report.innerText();
    for(const phrase of expected)if(!text.includes(phrase))throw Error('missing report text: '+phrase);
   };
   await resume();await (await find()).click({timeout:8000});
   await choose([1]);await p.locator('#workshop-pure-lists-trial').focus();await p.keyboard.press('Space');
   if(!await report.locator('h4').evaluate(heading=>heading===document.activeElement))throw Error('trial heading not focused');
   await claim('もとの版だけを読み直せません');
   const diagram=report.locator('figure');
   if(!(await diagram.getByRole('listitem').first().innerText()).includes('もとの版。X（0）'))throw Error('lost reference is not shown');
   await check();
   if(!(await p.locator('#new-step').innerText()).includes('1 / 5'))throw Error('two heads pointing to the new version accepted');
   await choose([1,0]);await trial();
   await claim('もとの版。A（1） → B（2） → C（3）','先頭に加えた版。X（0） → A（1）');
   if(await diagram.getByRole('listitem').count()!==2)throw Error('two versions missing');
   await check();
   await choose([0]);await trial();await claim('もとの版。A（1） → B（9）');
   await check();
   if(!(await p.locator('#new-step').innerText()).includes('2 / 5'))throw Error('mutation accepted when previous version must be preserved');
   await choose([0,1]);await resume();
   await choice(1).waitFor({timeout:8000});
   if(await choice(1).getAttribute('aria-pressed')!=='true')throw Error('copy choice not restored');
   await trial();await claim('用意した札は 2 枚','もとの版。A（1） → B（2） → C（3）','途中を直した版。P（1） → D（9） → C（3）');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('version diagram overflow');
   await check();await choose([1]);await trial();await claim('「1、2」を読める席は3つです');await check();
   await choose([0]);await trial();await claim('3・5・3','足すと 11','もとの 3・1・5・3');await check();
   await choose([2]);await trial();await claim('数える方は 6 → 6','合計を残す方は 6 → 12');await check();
   if(!(await p.locator('#success-dialog').innerText()).includes('同じ入力の計算'))throw Error('lesson missing');
   await p.keyboard.press('Escape');await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await click('#open-result');await click('#finish');await resume();
   const art=p.locator('img[src$="result-workshop-pure-lists.webp"]');
   await art.evaluate(img=>img.decode());
   if(await art.evaluate(img=>img.naturalWidth)<1000)throw Error('ending art missing');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('horizontal overflow');
   if(await p.locator('#new-back').innerText()!=='精霊の工房へ戻る')throw Error('incorrect region return');
   await click('#new-back');
   if(!(await (await find(true)).innerText()).includes('達成済み'))throw Error('completion missing');
   results.push({width,ok:errors.length===0,errors});
  }catch(error){results.push({width,ok:false,error:String(error),errors});}
  finally{await context.close();}
 }
 return {ok:results.every(result=>result.ok),results};
}
