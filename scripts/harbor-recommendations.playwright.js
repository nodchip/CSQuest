async page=>{
 const results=[];
 for(const viewport of [{width:1280,height:800},{width:390,height:844}]){
  const context=await page.context().browser().newContext({viewport,reducedMotion:'reduce'});
  const p=await context.newPage(),errors=[];
  p.setDefaultTimeout(10000);
  p.on('pageerror',error=>errors.push(error.message));
  p.on('console',message=>{if(message.type()==='error')errors.push(message.text());});
  let stage='harbor menu';
  try{
   await p.goto(new URL('./',page.url()).href);
   await p.evaluate(()=>{
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'harbor',program:['forward','forward'],executed:true,completed:['forest','branch','river'],
     storyHeard:['workshop','river'],mapVisited:['workshop','river','harbor']
    }));
   });
   await p.reload();
   await p.locator('#continue').click();
   await p.locator('#harbor-open-quests').click();
   const menu=p.locator('.windmill-quest-menu:visible');
   await menu.getByRole('heading',{name:'おすすめ依頼',exact:true}).waitFor();
   const recommendations=await menu.locator('button.is-recommended').evaluateAll(buttons=>buttons.map(button=>button.dataset.boardQuest));
   if(recommendations.join(',')!=='harbor-message,harbor-parallel')throw Error('おすすめ依頼の順番が違います: '+recommendations.join(', '));
   await menu.locator('.quest-nav-practice > summary').click();
   await menu.locator('[data-board-quest="harbor-board-tools"]:not(.is-recommended)').waitFor();

   stage='message completion';
   await menu.locator('[data-board-quest="harbor-message"]').click();
   for(const point of ['light','hill','home'])await p.locator(`[data-point="${point}"]`).click();
   await p.locator('#open-result').click();
   const next=container=>container.getByRole('button',{name:/次の依頼へ進む.*1台の台車で2人の荷物を運ぶ/u}).and(container.locator('[data-result-next="harbor-parallel"]'));
   const dialog=p.locator('#success-dialog[open]');
   await next(dialog).waitFor();
   await dialog.locator('#finish').click();
   await next(p.locator('[data-quest-result="harbor-message"]')).click();
   await p.locator('[data-quest-id="harbor-parallel"]').waitFor();
   await p.locator('#new-step').getByText('1 / 2',{exact:false}).waitFor();
   if(await p.locator('.story-conversation,.travel-unlock').count())throw Error('別画面が依頼の開始に割り込みました');
   results.push({viewport,ok:!errors.length,errors});
  }catch(error){results.push({viewport,stage,ok:false,error:String(error),errors});}
  finally{await context.close();}
 }
 return {ok:results.every(result=>result.ok),results};
}
