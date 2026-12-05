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
     'guide-needs','guide-signs','guide-access','guide-observe','guide-privacy','guide-release-duty','guide-platform-budgets','guide-platform-io','guide-platform-workbench','guide-web-counter','guide-sign-study','guide-study-findings','guide-study-plan','guide-notice-arguments','guide-community-notices','guide-ethical-lenses','guide-notice-review','guide-bridge-briefing','guide-relay-team','guide-technical-manual','guide-travel-data','guide-private-reports','guide-privacy-context','guide-research-privacy','guide-public-notices','guide-release-quality','guide-safety-dissent','guide-work-conditions','guide-mentored-work','guide-credentials-codes','guide-technology-values','guide-ewaste-policy'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'guide',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const resume=async()=>{await p.reload();await p.locator('#continue').click();};
   const open=async()=>{
    await p.locator('#guide-open-quests').click();
    const group=p.getByRole('button',{name:/案内を続ける環境負荷を調べる/});
    for(let i=0;i<20;i++){
     if(await group.count()){await group.click();return;}
     await p.getByRole('button',{name:'次の種類 →'}).click();
    }
    throw Error('guide-lantern-lifecycle group missing');
   };
   const id="guide-lantern-lifecycle",lesson="ITU-T L.1410",trials=[
    [
     [["run"],"比べられる"],
     [["plan:short","run"],"働きか期間が違う"],
     [["plan:dim","run"],"弱い明るさ"],
    ],
    [
     [["run"],"今の灯りを修理 60、新しい灯りへ交換 24"],
     [["scope:full","run"],"今の灯りを修理 77、新しい灯りへ交換 96"],
    ],
    [
     [["run"],"今の灯りを修理 77、新しい灯りへ交換 96"],
     [["town:high","run"],"今の灯りを修理 167、新しい灯りへ交換 132"],
    ],
    [
     [["run"],"板 5、中継所 0、工房 0、合計 5"],
     [["scope:all","run"],"板 5、中継所 9、工房 12、合計 26"],
     [["scope:share","run"],"板 5、中継所 3、工房 4、合計 12"],
    ],
    [
     [["run"],"修理して使う 300、交換して使う 120"],
     [["record:water","run"],"交換用の材料 5、今の灯りの材料を残す 1"],
     [["record:workers","run"],"当番が変わってからの様子 まだ聞いていない"],
     [["record:returns","run"],"引き取った 4、直せた 2、行き先を調べている 2"],
    ],
    [
     [["run"],"どの数を足したか分からない"],
     [["notes:trace","run"],"三年間に0.2で換え、作る・使う・片づけの三つを数えた"],
    ],
    [
     [["run"],"同じ明るさのまま続く"],
     [["spare:missing","run"],"予備の灯りを先に手配する"],
     [["method:replace","run"],"使う間の負担と道具の行き先を控える"],
    ],
   ];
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
   const explanations=["一日だけの交換や暗い案は、三年間同じ明るさを提供していないので、負担の差に働きの違いが混じります","使う間だけなら交換24と修理60で交換が少なくなります","同じ力あたりの負担が0.2の町では作る分などを含めて修理77、交換96です","板だけなら中継所と工房を使う負担が内訳から落ちます","近くで使う力が減っても、材料を採る里の水や働き方がどう変わるかは別に調べる必要があります","合計だけだと、何年分か、力を何倍で換えたか、作る分も入れたか分からず、条件を替えられません","部品を直す間は元の灯りを使えないため、予備がなければ案内が暗くなります"];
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
   const art=p.locator('img[src$="result-guide-lantern-lifecycle.webp"]');
   await art.evaluate(img=>img.decode());
   if(await art.evaluate(img=>img.naturalWidth)<1000)throw Error('ending art missing');
   await p.locator('#new-back').click();await open();
   if(!(await quest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion missing');
   results.push({width,ok:errors.length===0,errors});
  }catch(error){results.push({width,ok:false,stage,error:String(error),errors});}
  finally{await context.close();}
 }
 return {ok:results.every(result=>result.ok),results};
}
