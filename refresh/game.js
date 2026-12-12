const root = document.getElementById('root');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const stageSelector = '.play [data-stage], .lesson-play .lesson-stage';
const objectSelector = 'button.ice-cube, button.cube, button.beach-shell';
const clickFeedback = 'button:not([disabled])';

function play(element, frames, duration) {
  if (!element || reduced.matches || !element.animate) return;
  return element.animate(frames, { duration, easing: 'cubic-bezier(.2,.75,.25,1)' });
}

function fly(source, from, destination) {
  const to = destination.getBoundingClientRect();
  if (!to.width || !to.height || Math.hypot(to.x - from.x, to.y - from.y) < 4) return;
  const ghost = source.cloneNode(true);
  ghost.removeAttribute('id');
  ghost.setAttribute('aria-hidden', 'true');
  ghost.tabIndex = -1;
  Object.assign(ghost.style, {
    position:'fixed', left:from.left+'px', top:from.top+'px',
    width:from.width+'px', height:from.height+'px', padding:'0',
    border:'0', background:'transparent', zIndex:'100', pointerEvents:'none'
  });
  for (const image of ghost.querySelectorAll('img')) {
    Object.assign(image.style, { width:'100%', height:'100%', objectFit:'contain' });
  }
  document.body.append(ghost);
  const previousVisibility = destination.style.visibility;
  destination.style.visibility = 'hidden';
  const animation = play(ghost, [
    { transform:'scale(.92)' },
    { transform:`translate(${to.x-from.x}px,${to.y-from.y}px) scale(${to.width/from.width})` }
  ], 280);
  function finish() {
    ghost.remove();
    destination.style.visibility = previousVisibility;
  }
  if (animation) animation.finished.then(finish, finish);
  else finish();
}

root.addEventListener('click', event => {
  if (reduced.matches || !(event.target instanceof Element)) return;
  const button = event.target.closest(clickFeedback);
  if (!button) return;
  const stage = button.closest(stageSelector);
  if (!stage || !button.matches(objectSelector) || button.matches('button.ice-cube')) {
    play(button, [{ scale:'.96' }, { scale:'1' }], 145);
    return;
  }
  const from = button.getBoundingClientRect();
  const tray = stage.querySelector('.sled-load');
  const isUndo = tray?.contains(button);
  const destinationSelector = isUndo ? '.tray button.ice-cube' : '.sled-load button.ice-cube';
  const previous = new Set(stage.querySelectorAll(destinationSelector));
  requestAnimationFrame(() => {
    const destination = [...stage.querySelectorAll(destinationSelector)].find(item => !previous.has(item));
    if (destination && from.width) fly(button, from, destination);
    else if (button.isConnected) play(button, [{ scale:'.9' }, { scale:'1' }], 185);
  });
}, true);

let lastScreen;
let lastPrompt;
let lastProgress;
const observer = new MutationObserver(() => {
  const screen = root.querySelector('.app-main .screen, .app-main .lesson-play');
  if (!screen) return;
  const stage = screen.querySelector('[data-stage], .atlas-grid, .lesson-stage, .stage');
  const prompt = screen.querySelector('.prompt-line');
  const progress = screen.querySelector('.progress-dots');
  if (screen !== lastScreen) {
    play(stage, [{ opacity:.65, translate:'0 5px' }, { opacity:1, translate:'0 0' }], 240);
  } else if (prompt && lastPrompt && lastPrompt !== prompt.textContent) {
    play(prompt, [{ opacity:.55 }, { opacity:1 }], 180);
  }
  const label = progress?.getAttribute('aria-label');
  if (label && lastProgress && label !== lastProgress) {
    play(progress.querySelector('.now'), [{ scale:'.75' }, { scale:'1.25' }, { scale:'1' }], 300);
  }
  lastScreen = screen;
  lastPrompt = prompt?.textContent;
  lastProgress = label;
});
observer.observe(root, { childList:true, subtree:true, characterData:true, attributes:true, attributeFilter:['aria-label'] });
