async page=>{
 const results=[];
 for(const width of [390,1280]){
  const context=await page.context().browser().newContext({viewport:{width,height:width===1280?800:844}});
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
     'workshop-debug-trace','workshop-debug-breakpoint','workshop-debug-repair'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'choices',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const resume=async()=>{await p.reload();await p.locator('#continue').click();};
   const open=async()=>{
    await p.locator('#workshop-open-quests').click();
    const group=p.getByRole('button',{name:/呪文の文字と文を読む/});
    for(let i=0;i<40;i++){
     if(await group.count()){await group.click();return;}
     const next=p.getByRole('button',{name:'次の種類 →'});
     if(!await next.count())break;
     await next.click();
    }
    throw Error('lifecycle group missing');
   };
   const id="workshop-token-rules",lesson="字句解析",trials=[
    [
     [["run"],"火灯（名前）／＝（等号）／12（数）"],
     [["text:two","run"],"火（特別な印）／灯（名前）／＝（等号）／12（数）"],
    ],
    [
     [["run"],"数の札 1／2、数の札の枚数 2枚"],
     [["rule:whole","run"],"数の札 12、数の札の枚数 1枚"],
     [["text:short","run"],"数の札 1、数の札の枚数 1枚"],
    ],
    [
     [["run"],"棚に書かれた数 まだ何も書かれていない"],
     [["task:write","run"],"棚に書かれた数 12"],
     [["text:short","run"],"棚に書かれた数 1"],
     [["text:double","run"],"棚に書かれた数 まだ何も書かれていない"],
    ],
    [
     [["run"],"途中で止まった所 最後まで読めた"],
     [["text:double","run"],"途中で止まった所 札を文として並べる所"],
     [["text:stray","run"],"途中で止まった所 文字「＊」を札にする所"],
     [["text:front","run"],"読めた札 なし"],
    ],
    [
     [["run"],"読み取り 最後まで読めた"],
     [["text:nested","run"],"読み取り 閉じる場所が合わない"],
     [["rule:inside","run"],"読み取り 最後まで読めた"],
     [["text:broken","run"],"読み取り 閉じる場所が合わない"],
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
   const explanations=["空白がない「火灯」は、長く続く1枚の名前札になります","続く数字をまとめれば、12は1枚に、1だけならその1枚になります","札を切り出すところまででは、並べ方も仕事もまだ確かめていません","等号が2つある巻物は札には分けられますが、並びを確かめるところで止まります","横に並べる決まりでは、外側を閉じる前の次の開き括弧を扱えません"];
   for(const [i,comparisons] of trials.entries()){
    if(i===1){
     const numeric=p.getByRole('group',{name:'数字の読み方',exact:true});
     const scroll=p.getByRole('group',{name:'読む巻物',exact:true});
     if(await numeric.getByRole('button').count()!==2||await scroll.getByRole('button').count()!==2)throw Error('experiment choices are not grouped');
     if(await act('rule:single').getAttribute('aria-pressed')!=='true'||await act('text:same').getAttribute('aria-pressed')!=='true')throw Error('initial selections are unclear');
    }
    for(const [j,[actions,expected]] of comparisons.entries()){
     for(const action of actions){
      if(i===1&&action==='run'&&j===1&&(await act('rule:whole').getAttribute('aria-pressed')!=='true'||await act('text:same').getAttribute('aria-pressed')!=='true'))throw Error('changing one option disturbed the other group');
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
   const art=p.locator('img[src$="result-workshop-token-rules.webp"]');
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
