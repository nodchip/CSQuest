export function showAdventureModal(dialog) {
  if (!dialog || dialog.open) return;
  if (!dialog.classList.contains('adventure-modal')) {
    dialog.classList.add('adventure-modal');
    dialog.setAttribute('closedby', 'any');

    const heading = document.getElementById(dialog.getAttribute('aria-labelledby'));
    const bar = document.createElement('div');
    bar.className = 'adventure-modal-heading';
    if (heading && dialog.contains(heading)) bar.append(heading);
    const close = document.createElement('button');
    close.type = 'button';
    close.className = 'adventure-modal-close';
    close.setAttribute('aria-label', '閉じる');
    close.textContent = '×';
    close.onclick = () => dialog.close();
    bar.append(close);
    dialog.prepend(bar);

    if (!('closedBy' in HTMLDialogElement.prototype)) {
      const outside = event => {
        const {left, right, top, bottom} = dialog.getBoundingClientRect();
        return event.target === dialog && (
          event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom
        );
      };
      let pressedOutside = false;
      dialog.addEventListener('pointerdown', event => { pressedOutside = outside(event); });
      dialog.addEventListener('pointercancel', () => { pressedOutside = false; });
      dialog.addEventListener('pointerup', event => {
        if (pressedOutside && outside(event)) dialog.close();
        pressedOutside = false;
      });
    }
  }
  dialog.showModal();
  dialog.dispatchEvent(new Event('adventure-modal-open', {bubbles:true}));
}

export function confirmAdventure(message) {
  const dialog = document.createElement('dialog');
  dialog.className = 'adventure-board settings-dialog';
  dialog.setAttribute('aria-labelledby', 'adventure-confirm-title');
  dialog.innerHTML = `<h2 id="adventure-confirm-title">確認</h2>
   <p></p><form method="dialog" class="actions">
    <button value="cancel" autofocus>やめる</button>
    <button class="primary" value="confirm">続ける</button>
   </form>`;
  dialog.querySelector('p').textContent = message;
  document.body.append(dialog);
  return new Promise(resolve => {
    dialog.addEventListener('close', () => {
      const accepted = dialog.returnValue === 'confirm';
      dialog.remove();
      resolve(accepted);
    }, {once:true});
    showAdventureModal(dialog);
  });
}
