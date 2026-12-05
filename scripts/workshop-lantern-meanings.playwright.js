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
     'workshop-debug-repair','workshop-grammar-trees','workshop-typed-lanterns','workshop-program-tools','workshop-name-boxes','workshop-binding-paths','workshop-shared-lanterns','workshop-stored-steps','workshop-lantern-procedures','workshop-module-boundaries','workshop-passing-lanterns'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'choices',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const resume=async()=>{await p.reload();await p.locator('#continue').click();};
   const open=async()=>{
    await p.locator('#workshop-open-quests').click();
    const group=p.getByRole('button',{name:/巻物を別の道具に渡す/});
    for(let i=0;i<40;i++){
     if(await group.count()){await group.click();return;}
     const next=p.getByRole('button',{name:'次の種類 →'});
     if(!await next.count())break;
     await next.click();
    }
    throw Error('lifecycle group missing');
   };
   const id="workshop-lantern-meanings",lesson="抽象構文木（AST）は具体構文の記号のうち構造を決める部分を取り出し、分岐の条件と枝を示します",trials=[[[["run"],"係へ届く知らせ 点灯"],[["layout:ready","run"],"係へ届く知らせ 待機"],[["oil:two","run"],"油の札に残った数 0"]],[[["run"],"終わった時の油 1杯"],[["oil:two","run"],"残りの数 0 を控える"],[["oil:five","run"],"終わった時の油 3杯"]],[[["run"],"巻物を動かした結果 0杯、待機"],[["oil:two","run"],"控えの見込み 0杯、点灯"],[["oil:five","run"],"巻物を動かした結果 3杯、点灯"]],[[["run"],"残った札は0以上か はい"],[["oil:five","run"],"残った札の数 3"],[["oil:wrong","run"],"残った札は0以上か いいえ"]],[[["run"],"点灯 → 確認"],[["order:second","run"],"確認 → 点灯"]]];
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
   const explanations=["2杯以上なら2杯使って点灯できます","1杯なら不足を確認してそのまま待機を伝えます","0杯と2杯は最後の油がどちらも0ですが、0杯では待機、2杯では点灯です","0以上から始めれば、2杯未満ならそのまま、2杯以上なら2杯引いても0以上です","最後に油が1杯残ることは同じです"];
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
   const citations=p.locator('#success-dialog details').filter({hasText:'出典'});
   await citations.locator('summary').click();
   for(const [label,href] of [["Software Foundationsの操作的意味論","https://softwarefoundations.cis.upenn.edu/plf-current/Smallstep.html"],["Software FoundationsのHoare論理","https://softwarefoundations.cis.upenn.edu/plf-current/Hoare.html"],["Pfenningの並行処理の観測","https://www.cs.cmu.edu/~fp/courses/15312-f02/handouts/24-picalc.pdf"]]){
    const link=citations.getByRole('link',{name:label,exact:true});
    await link.waitFor();
    if(await link.getAttribute('href')!==href)throw Error('lesson source is missing');
   }
   stage='ending';
   await p.keyboard.press('Escape');await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await p.locator('#open-result').click();await p.locator('#finish').click();await resume();
   const art=p.locator('img[src$="result-workshop-lantern-meanings.webp"]');
   await art.evaluate(img=>img.decode());
   if(!(await p.locator("#app").innerText()).includes("最後の油の量が同じでも、「確認」と「点灯」が届いた順は違ったね。係の手元に出た知らせも控えておこう。"))throw Error("quest ending missing");
   if(await art.evaluate(img=>img.naturalWidth)<1000)throw Error('ending art missing');
   await p.locator('#new-back').click();await open();
   if(!(await quest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion missing');
   results.push({width,ok:errors.length===0,errors});
  }catch(error){results.push({width,ok:false,stage,error:String(error),errors});}
  finally{await context.close();}
 }
 return {ok:results.every(result=>result.ok),results};
}
