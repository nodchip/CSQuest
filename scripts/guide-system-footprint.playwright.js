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
     'guide-needs','guide-signs','guide-access','guide-observe','guide-privacy','guide-release-duty','guide-platform-budgets','guide-platform-io','guide-platform-workbench','guide-web-counter','guide-sign-study','guide-study-findings','guide-study-plan','guide-notice-arguments','guide-community-notices','guide-ethical-lenses','guide-notice-review','guide-bridge-briefing','guide-relay-team','guide-technical-manual','guide-travel-data','guide-private-reports','guide-privacy-context','guide-research-privacy','guide-public-notices','guide-release-quality','guide-safety-dissent','guide-work-conditions','guide-mentored-work','guide-credentials-codes','guide-technology-values','guide-ewaste-policy','guide-lantern-lifecycle'];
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
    throw Error('guide-system-footprint group missing');
   };
   const id="guide-system-footprint",lesson="AI の学習や推論",trials=[
    [
     [["run"],"探す 12、知らせを送る 18、控えを保つ 3、待つ間 8、合計 41"],
     [["plan:listed","run"],"探す 4、知らせを送る 5、控えを保つ 6、待つ間 8、合計 23"],
    ],
    [
     [["run"],"想定の目盛り 23、通行止め 出発する前に旅人に届く"],
     [["plan:batch","run"],"想定の目盛り 16、通行止め 夕方に出発した旅人に届かない"],
     [["plan:urgent","run"],"想定の目盛り 16、通行止め 出発する前に旅人に届く"],
    ],
    [
     [["run"],"千件当たり 41、一日の合計 41"],
     [["plan:new","run"],"千件当たり 16、一日の合計 16"],
     [["count:three","run"],"千件当たり 16、一日の合計 48"],
    ],
    [
     [["run"],"通勤 6目盛り減る、残り まだ見ていない"],
     [["scope:all","run"],"家と職場を暖める 7目盛り増える、この例の差 1目盛り増える"],
     [["case:order","scope:travel","run"],"店への往復 4目盛り減る、残り まだ見ていない"],
     [["scope:all","run"],"梱包と積み直し 3目盛り増える、この例の差 1目盛り減る"],
    ],
    [
     [["run"],"計算した人 6人、できた帳面を照らした人 6人、送った知らせ 12通"],
     [["plan:duty","run"],"計算した人 1人、できた帳面を照らした人 6人、送った知らせ 7通"],
    ],
    [
     [["run"],"手元 2、遠くで最初に練習 未確認"],
     [["scope:all","run"],"遠くで最初に練習 20、遠くで答える分と冷やす分 8、合計 30"],
     [["visits:ten","run"],"遠くで最初に練習 20、遠くで答える分と冷やす分 40、合計 70"],
    ],
    [
     [["run"],"二つを数えた結果 未確認"],
     [["scope:both","run"],"遠くの工房と、長く知らせを送る負担 9目盛り増える、二つを数えた結果 2目盛り増える"],
     [["scope:people","run"],"遠くから相談できた旅人 6人、町の窓口を訪ねた旅人 4人減った、工房の新しい当番 夕方も返事をする"],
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
   const explanations=["名前の札を保つ分は3から6に増えますが、探す分と送る分が大きく減るため、合計は41から23に下がります","全部を夜までまとめると負担は16に減りますが、通行止めは旅人の出発に間に合いません","新しい台は千件なら16ですが、三千件の日はその3倍の48です","家で働く案では通勤が6減っても暖房が7増えて合計は1増えます","当番一人にすると帳面を作る計算は6人から1人に減ります","質問2回でも遠くの台の練習20と答え・冷却の8がかかるため、手元の2だけでは全体の30が見えません","町の仕事が7減っても、工房と長い便で9増えるため、二つの場所を合わせると2増えます"];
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
   const art=p.locator('img[src$="result-guide-system-footprint.webp"]');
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
