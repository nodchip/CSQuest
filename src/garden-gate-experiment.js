const lanterns = ['赤も青も消灯', '赤だけ点灯', '青だけ点灯', '赤と青が点灯'];

export function observeGardenGate(scene, setting) {
  if ((scene !== 0 && scene !== 1) || !Number.isInteger(setting) || setting < 0 || setting >= lanterns.length) {
    return null;
  }
  const red = (setting & 1) !== 0;
  const blue = (setting & 2) !== 0;
  return { setting, lamps: lanterns[setting], open: scene === 0 ? red && blue : red || blue };
}

export function readGardenGateTrials(scene, settings) {
  if (!Array.isArray(settings) || new Set(settings).size !== settings.length) return [];
  const results = settings.map(setting => observeGardenGate(scene, setting));
  return results.every(Boolean) ? results : [];
}

export function gardenGateExperimentMarkup(scene, trials) {
  const rule = scene === 0 ? '赤と青の両方が点くと開きます。' : '赤か青の少なくとも一方が点くと開きます。';
  const setting = trials.at(-1)?.setting ?? 0;
  const readings = lanterns.map((lamps, index) => {
    const reading = trials.find(({setting}) => setting === index);
    const result = reading ? (reading.open ? '門が開いた' : '門は閉じたまま') : '未確認';
    return `<li>${lamps} → ${result}</li>`;
  }).join('');
  const visual = `<section><h3>試した組み合わせ（${trials.length} / 4）</h3>
    <ul>${readings}</ul></section>`;
  const controls = `<p id="new-prompt">${rule} 灯りを切り替え、四通りで門を試しましょう。</p>
    <fieldset><legend>門の灯り</legend>
      <label><input type="checkbox" id="garden-gate-red" ${setting & 1 ? 'checked' : ''}> 赤い灯りを点ける</label>
      <label><input type="checkbox" id="garden-gate-blue" ${setting & 2 ? 'checked' : ''}> 青い灯りを点ける</label>
    </fieldset>
    <p><button id="garden-gate-test" type="button" class="primary">門を試す</button></p>
    <p><button ${trials.length === 4 ? 'id="four-check" class="primary"' : 'class="primary task-reserved" disabled'} type="button">結果を記録する</button></p>`;
  return {visual, controls};
}
