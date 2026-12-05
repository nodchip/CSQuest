async page=>{
 const results=[];
 for(const width of [390,1280]){
  const context=await page.context().browser().newContext({viewport:{width,height:width===390?844:800}});
  const p=await context.newPage(),errors=[];
  p.on('pageerror',error=>errors.push(String(error)));
  p.setDefaultTimeout(7500);
  let stage='open';
  try{
   await p.goto(new URL('./',page.url()).href);
   await p.evaluate(async()=>{
    const world=await import('./src/world-progress.js');
    const story=await import('./src/story-climax.js');
    const completed=[...world.storyRegions.flatMap(region=>world.worldRegionQuests[region].slice(0,2)),
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs',
     'workshop-debug-trace','workshop-debug-breakpoint','workshop-debug-repair','workshop-typed-lanterns','workshop-typing-time','workshop-shared-pouch'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'choices',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const resume=async()=>{await p.reload();await p.locator('#continue').click();};
   const open=async()=>{
    await p.locator('#workshop-open-quests').click();
    const group=p.getByRole('button',{name:/同じ設計で違う品を扱う/});
    for(let i=0;i<40;i++){
     if(await group.count()){await group.click();return;}
     const next=p.getByRole('button',{name:'次の種類 →'});
     if(!await next.count())break;
     await next.click();
    }
    throw Error('lifecycle group missing');
   };
   const id="workshop-lamp-dispatch",lesson="多相性には、共通の型変数を使うパラメータ多相、上位型の約束で下位型を扱うサブタイプ多相、同名の手順を選ぶオーバーロード、型変換などがあります",trials=[[[["run"],"札の書き方 普通の灯り、台に残った灯り 月の灯り"],[["visitor:fireFire","run"],"札の書き方 月の灯り"]],[[["run"],"開いた点検帳 普通の灯りの帳面"],[["visitor:fireFire","run"],"開いた点検帳 月の灯りの帳面"]],[[["run"],"鳴った合図 普通の灯りの音"],[["lamp:fire","run"],"札を見て開いた点検帳 普通の灯りの帳面、鳴った合図 月の灯りの音"]],[[["run"],"普通の桁をそのまま受け取る道具"],[["case:wide","run"],"大きな桁をそのまま受け取る道具"],[["case:only","run"],"大きな桁に写して受け取る道具"],[["case:pair","run"],"一つに決められない"]],[[["run"],"返った札 数 2"],[["task:copyText","run"],"返った札 言葉 月"],[["task:light","run"],"受け取った灯り 月の灯り"],[["task:inspect","run"],"開いた点検帳 月の灯りの帳面"],[["task:measure","run"],"写した数 2"]]];
   const act=action=>p.locator('[data-experiment-action="'+action+'"]');
   const quest=p.locator('[data-board-quest="'+id+'"]');
   const status=p.locator('#experiment-status');
   const next=p.locator('#experiment-next');
   const advance=p.locator('#new-check');
   await resume();await open();await quest.click();
   stage='compare conditions';
   await act('run').waitFor();
   if(await advance.count())throw Error('untried scene can advance');
   await next.locator('summary').focus();await p.keyboard.press('Space');
   if(await next.getAttribute('open')===null)throw Error('keyboard did not open the hint');
   const explanations=["「普通」と書いた札でも載せられるのは、月の灯りが普通の灯りとしても扱えるためです","実物が月の灯りでも、「普通」の札を掛けて渡すと普通の点検帳を開きます","普通の札は同じでも、月の灯りを置けば月の音が鳴ります","普通の2を大きな桁に写すことはできますが、普通の桁を直接受け取る道具があればそちらを使えます","そのまま返す道具は、扱う品に合わせて同じ手順を使えます"];
   for(const [i,comparisons] of trials.entries()){
    for(const [j,[actions,expected]] of comparisons.entries()){
     for(const action of actions){
      if(action==='run'){
       await act(action).focus();
       await p.keyboard.press('Space');
      }else await act(action).click();
     }
     if(!(await status.innerText()).includes(expected))throw Error('missing result '+expected);
     if(j===0&&await advance.count())throw Error('scene advanced after one trial');
     if(i===0&&j===0){
      if(await next.getAttribute('open')===null)throw Error('the hint closed during a trial');
      const remaining=await next.locator('li').allTextContents();
      await resume();await act('run').waitFor();
      if(!(await status.innerText()).includes(expected))throw Error('lost the saved trial');
      if(JSON.stringify(await next.locator('li').allTextContents())!==JSON.stringify(remaining))throw Error('lost the saved list of remaining trials');
     }
    }
    if(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth))throw Error('horizontal overflow');
    if(await next.count())throw Error('completed trials still listed');
    await advance.click();
    const reason=p.locator('#new-reason');
    await reason.waitFor();
    if(!(await reason.innerText()).includes(explanations[i]))throw Error('missing explanation: '+explanations[i]);
    await p.keyboard.press('Enter');
   }
   await p.locator('#success-dialog[open]').waitFor();
   if(!(await p.locator('#success-dialog').innerText()).includes(lesson))throw Error('lesson missing');
   stage='ending';
   await p.keyboard.press('Escape');await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await p.locator('#open-result').click();await p.locator('#finish').click();await resume();
   const art=p.locator('img[src$="result-workshop-lamp-dispatch.webp"]');
   await art.evaluate(img=>img.decode());
   if(!(await p.locator("#app").innerText()).includes("札を替えると開く帳面が変わって、音は台に置いた灯りで決まるんだね。"))throw Error("quest ending missing");
   if(await art.evaluate(img=>img.naturalWidth)<1000)throw Error('ending art missing');
   await p.locator('#new-back').click();await open();
   if(!(await quest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion missing');
   results.push({width,ok:errors.length===0,errors});
  }catch(error){results.push({width,ok:false,stage,error:String(error),errors});}
  finally{await context.close();}
 }
 return {ok:results.every(result=>result.ok),results};
}
