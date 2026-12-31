// Reassemble large releases in order, without creating a 170 MB JS string.
const box = document.querySelector('main');
const {size, prefix} = box.dataset;
const meter = box.querySelector('progress');
const note = box.querySelector('output');
const retry = box.querySelector('button');
const parts = [];
let done = 0;
async function start() {
  retry.hidden = true;
  note.textContent = 'Connecting…';
  try {
    while (done < Number(size)) {
      const res = await fetch(prefix + parts.length + '.bin', typeof AbortSignal.timeout === 'function' ? {signal: AbortSignal.timeout(180000)} : {});
      if (!res.ok) throw Error(res.status);
      const part = await res.blob();
      if (part.size !== Math.min(12 * 1024 * 1024, size - done)) throw Error('Incomplete download');
      parts.push(part);
      done += part.size;
      meter.value = done;
      note.textContent = (done / 1e6).toFixed(1) + ' of ' + (size / 1e6).toFixed(1) + ' MB';
    }
    const src = URL.createObjectURL(new Blob(parts, {type:'text/html;charset=utf-8'}));
    const game = document.createElement('iframe');
    game.title = document.querySelector('h1').textContent;
    game.allow = 'autoplay; fullscreen; gamepad';
    game.allowFullscreen = true;
    game.style.visibility = 'hidden';
    game.onload = () => {
      game.style.visibility = 'visible';
      game.focus();
      box.hidden = true;
      URL.revokeObjectURL(src);
    };
    note.textContent = 'Starting game…';
    game.src = src;
    document.body.append(game);
    parts.length = 0;
  } catch (e) {
    note.textContent = 'Download paused. Check your connection or use the offline file.';
    retry.hidden = false;
  }
}
retry.onclick = start;
start();
