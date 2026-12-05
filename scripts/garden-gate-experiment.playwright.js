async page => {
  const results = [];
  for (const width of [390, 1280]) {
    const context = await page.context().browser().newContext({viewport: {width, height: width === 390 ? 844 : 800}});
    const p = await context.newPage();
    const errors = [];
    p.on('pageerror', error => errors.push(String(error)));
    try {
      await p.goto(new URL('./', page.url()).href);
      await p.evaluate(async () => {
        const {storyRegions, worldRegionQuests} = await import('./src/world-progress.js');
        const {climaxSteps} = await import('./src/story-climax.js');
        localStorage.setItem('csquest-workshop-journey-story-v2', JSON.stringify({
          place: 'four-quest', fourActive: 'garden-logic', program: ['forward', 'forward'], executed: true,
          completed: [...new Set(storyRegions.flatMap(region => worldRegionQuests[region].slice(0, 2)))],
          storyClimaxHistory: climaxSteps.map(step => step.answer), storyClimaxComplete: true,
        }));
      });
      const resume = async () => {
        await p.reload();
        await p.locator('#continue').click();
        await p.locator('#garden-gate-test').waitFor();
      };
      const testGate = async (setting, expectedOpen) => {
        await p.locator('#garden-gate-red').setChecked(Boolean(setting & 1));
        await p.locator('#garden-gate-blue').setChecked(Boolean(setting & 2));
        await p.locator('#garden-gate-test').click();
        if (await p.locator('.task-controls #garden-gate-test').count() !== 1) throw Error('Gate switches are outside the controls');
        const status = await p.locator('#four-status').innerText();
        if (!status.includes(expectedOpen ? '門が開きました' : '門は閉じたまま')) {
          throw Error('The gate did not respond to the selected lamps: ' + status);
        }
      };
      const record = async words => {
        await p.locator('#four-check').click();
        const result = await p.locator('#new-reason').innerText();
        if (!result.startsWith('観察結果。') || !result.includes(words)) throw Error('Missing observation: ' + result);
        if (await p.locator('.task-controls .task-review #new-next').count() !== 1 ||
            await p.locator('.task-visual :is(button,input,.task-review)').count() !== 0) throw Error('Gate review entered the observation area');
        if (!await p.locator('#new-next').evaluate(button=>button===document.activeElement)) throw Error('Gate review lost focus');
        await p.keyboard.press('Enter');
      };
      await resume();
      if (await p.locator('#four-check').count()) throw Error('Can finish before running the experiment');
      await testGate(1, false);
      await testGate(1, false);
      await resume();
      if (!await p.getByRole('heading', {name: '試した組み合わせ（1 / 4）'}).count()) throw Error('The recorded trial was lost');
      for (const [setting, open] of [[3, true], [0, false], [2, false]]) await testGate(setting, open);
      await record('二つとも点いたときだけ');
      for (const [setting, open] of [[3, true], [0, false], [2, true], [1, true]]) await testGate(setting, open);
      await record('二つとも消えたときだけ');
      await p.locator('#success-dialog[open]').waitFor();
      if (await p.evaluate(() => document.documentElement.scrollWidth > innerWidth)) throw Error('The experiment overflows the screen');
      await p.locator('#review').click();
      await p.waitForFunction(()=>document.activeElement.id==='open-result');
      if (await p.locator('.task-visual li').count() !== 4 ||
          await p.locator('.task-controls #open-result').count() !== 1) throw Error('The completed gate lost its records or controls');
      await p.reload();
      await p.locator('#continue').click();
      await p.locator('.task-controls #open-result').waitFor();
      if (await p.locator('.task-visual li').count() !== 4) throw Error('The final record was not restored');
      await p.locator('#open-result').click();
      await p.locator('#finish').click();
      const completed = await p.evaluate(() => JSON.parse(localStorage.getItem('csquest-workshop-journey-story-v2')).completed);
      if (!completed.includes('garden-logic')) throw Error('The achievement is missing');
      results.push({width, ok: errors.length === 0, errors});
    } catch (error) {
      results.push({width, ok: false, error: String(error), errors});
    } finally {
      await context.close();
    }
  }
  return {ok: results.every(result => result.ok), results};
}
