async page=>{
 const results=[];
 for(const width of [390,1280]){
  const context=await page.context().browser().newContext({viewport:{width,height:width===390?844:800}});
  const p=await context.newPage(),errors=[];
  p.on('pageerror',error=>errors.push(String(error)));
  let stage='open';
  try{
   await p.goto(new URL('./',page.url()).href);
   await p.evaluate(async()=>{
    const world=await import('./src/world-progress.js');
    const story=await import('./src/story-climax.js');
    const completed=[...world.storyRegions.flatMap(region=>world.worldRegionQuests[region].slice(0,2)),
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'sky',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const click=selector=>p.locator(selector).click({timeout:8000});
   const resume=async()=>{await p.reload();await click('#continue');};
   const open=async()=>{
    await click('#sky-open-quests');
    for(let i=0;i<20;i++){
     const group=p.getByRole('button',{name:/宛先と送り方を確かめる/});
     if(await group.count()){await group.click();return;}
     const next=p.getByRole('button',{name:'次の種類 →'});
     if(!await next.count())break;
     await next.click();
    }
    throw Error('shared-channel group missing');
   };
   const id="tower-shared-channel",lesson="ALOHA",trials=[
    [
     [["run"],"その刻は空いた"],
     [["count:one","run"],"Aが届いた"],
     [["count:two","run"],"声が重なった"],
    ],
    [
     [["win","loss","run"],"手元にある、今回の便 届いたと分からず次のくじを待つ"],
     [["win","ack","run"],"もうない、今回の便 届いたと確認できた"],
    ],
    [
     [["run"],"空いた組 1、一人だけ送った組 2、二人以上送った組 1、全部のくじの組 4、届いた割合 50.00％"],
     [["draw:shared","run"],"一人だけ送った組 0、二人以上送った組 1、全部のくじの組 2、届いた割合 0.00％"],
    ],
    [
     [["run"],"全部のくじの組 16、届いた割合 25.00％"],
     [["lot:quarter","run"],"全部のくじの組 256、届いた割合 42.19％"],
     [["lot:eighth","run"],"全部のくじの組 4096、届いた割合 33.50％"],
    ],
    [
     [["run"],"各刻に送った人 A、B、C、D、届いた知らせ 4通"],
     [["load:first","run"],"各刻に送った人 A、B、空き、空き、届いた知らせ 2通"],
    ],
    [
     [["run"],"各刻に送った人 A、空き、空き、空き、Aが送れた数 1通"],
     [["rule:shared","run"],"各刻に送った人 A、A、A、空き、Aが送れた数 3通"],
    ],
    [
     [["run"],"分かる、そろっている場合に空く刻 3刻"],
     [["clock:shift","run"],"刻の境目がずれ、知らせが重なることがある"],
     [["clock:same","rule:shared","run"],"分かる、そろっている場合に空く刻 1刻"],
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
   const explanations=["誰も出さない刻は空き、一人ならその声が届きます","返事がないうちに札を捨てると、届いたか分からないのに送り直す札を失います","別々に引くと、AだけかBだけが当たる二通りが四通りの中にあります","二枚に一枚だと一人だけ当たるのは16組中4組です","一通ずつ持てば割り当てられた刻で順番に送れるので、四刻で四通届きます","固定するとAは最初の刻しか使えず、一通送って二通が残ります","時計がずれると、一人が自分の刻と思って送っても別の人の刻に重なることがあります"];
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
   await p.keyboard.press('Escape');
   await p.waitForFunction(()=>document.activeElement.id==='open-result',null,{timeout:3000});
   await click('#open-result');
   await click('#finish');
   await resume();
   const art=p.locator('img[src$="result-tower-shared-channel.webp"]');
   await art.evaluate(img=>img.decode());
   if(await art.evaluate(img=>img.naturalWidth)<1000)throw Error('result art did not load');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('horizontal overflow');
   await click('#new-back');
   await open();
   if(!(await quest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion missing');
   results.push({width,ok:errors.length===0,errors});
  }catch(error){results.push({width,ok:false,stage,error:String(error),errors});}
  finally{await context.close();}
 }
 return {ok:results.every(result=>result.ok),results};
}
