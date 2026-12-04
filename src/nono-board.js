const directions = ['上', '右', '下', '左'];
const positions = [[0, -1], [1, 0], [0, 1], [-1, 0]];

const at = (root, x, y) => root.querySelector(`[data-grid-column="${x}"][data-grid-row="${y}"]`);
const blocked = step => step?.message.startsWith('前は壁');
const wallAhead = (step, x, y) => {
  const [dx, dy] = positions[step.direction];
  return x === step.x + dx && y === step.y + dy;
};

export function nonoBoard(level, {name, target = '灯りのかけら', marker = '✦', trace = [], showGoal = true, answers, selected = []}) {
  const {start, direction, cols, rows, goal, walls} = level;
  const position = trace.at(-1) ?? {x: start[0], y: start[1], direction};
  const lastBlocked = blocked(trace.at(-1));
  const blocksAtEdge = lastBlocked && !walls.some(([x, y]) => wallAhead(position, x, y));
  const cells = Array.from({length:rows * cols}, (_, index) => {
    const x = index % cols, y = Math.floor(index / cols);
    const wall = walls.some(([wx, wy]) => x === wx && y === wy);
    const finish = showGoal && goal[0] === x && goal[1] === y;
    const here = x === position.x && y === position.y;
    const visited = trace.slice(0, -1).some(step => x === step.x && y === step.y);
    const label = `${y + 1}行${x + 1}列${wall ? '、壁' : ''}${finish ? '、' + target : ''}`;
    const classes = ['tile', wall && 'wall', finish && 'step-goal', visited && 'step-visited',
      finish && here && trace.length > 0 && 'step-reached',
      lastBlocked && (blocksAtEdge ? here : wallAhead(position, x, y)) && 'step-blocked'].filter(Boolean).join(' ');
    const answer = answers?.findIndex(([column, row]) => column === x && row === y) ?? -1;
    const choose = answer < 0 ? '' : `<button type="button" class="step-cell-answer" data-step-choice="${answer}" aria-label="${label}を選ぶ" aria-pressed="${selected.includes(answer)}">${answer + 1}</button>`;
    return `<div class="${classes}" role="gridcell" data-grid-column="${x}" data-grid-row="${y}" data-tile-name="${label}" aria-label="${label}${here ? '、ノノ、' + directions[position.direction] + '向き' : ''}">${wall ? '<span aria-hidden="true">♣</span>' : finish ? `<span aria-hidden="true">${marker}</span>` : ''}${choose}</div>`;
  }).join('');
  return `<div class="map step-board" role="grid" aria-label="${name}" style="--step-columns:${cols}">
   ${cells}<span class="step-actor" aria-hidden="true" style="--step-x:${position.x};--step-y:${position.y}" data-direction="${position.direction}">
    <span class="step-avatar"></span><span class="step-direction"></span>
   </span>
  </div>`;
}

function place(root, actor, step) {
  const current = at(root, step.x, step.y);
  const previous = root.querySelector('[data-nono-here]');
  if (previous) {
    previous.removeAttribute('data-nono-here');
    previous.setAttribute('aria-label', previous.dataset.tileName);
    if (previous !== current) previous.classList.add('step-visited');
  }
  actor.style.setProperty('--step-x', step.x);
  actor.style.setProperty('--step-y', step.y);
  actor.dataset.direction = step.direction;
  current.dataset.nonoHere = '';
  current.setAttribute('aria-label', current.dataset.tileName + '、ノノ、' + directions[step.direction] + '向き');
}

export async function animateNono(root, trace, status) {
  const actor = root.querySelector('.step-actor');
  const [first, ...steps] = trace;
  const reduced = document.documentElement.dataset.motion === 'off' ||
    matchMedia('(prefers-reduced-motion: reduce)').matches;
  root.querySelectorAll('.tile').forEach(tile => {
    tile.classList.remove('step-reached', 'step-visited', 'step-blocked');
    tile.removeAttribute('data-nono-here');
    tile.setAttribute('aria-label', tile.dataset.tileName);
  });
  root.classList.remove('step-playing');
  place(root, actor, first);
  if (!reduced) {
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    if (!root.isConnected) return;
    root.classList.add('step-playing');
  }
  for (const step of steps) {
    if (!root.isConnected) return;
    root.querySelector('.step-blocked')?.classList.remove('step-blocked');
    root.querySelector('.step-reached')?.classList.remove('step-reached');
    place(root, actor, step);
    const goal = root.querySelector('.step-goal[data-nono-here]');
    if (goal) goal.classList.add('step-reached');
    if (blocked(step)) {
      const [dx, dy] = positions[step.direction];
      const wall = at(root, step.x + dx, step.y + dy);
      (wall ?? at(root, step.x, step.y)).classList.add('step-blocked');
    } else if (step.message.startsWith('壁がある')) {
      const [dx, dy] = positions[(step.direction + 3) % 4];
      const wall = at(root, step.x + dx, step.y + dy);
      (wall ?? at(root, step.x, step.y)).classList.add('step-blocked');
    }
    if (!reduced) await new Promise(resolve => setTimeout(resolve, 185));
  }
  root.classList.remove('step-playing');
  if (status) status.textContent = trace.at(-1).message;
}
