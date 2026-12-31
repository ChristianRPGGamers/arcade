const viewer = document.querySelector('dialog');
if (viewer?.showModal) {
  const photo = viewer.querySelector('img');
  for (const link of document.querySelectorAll('.shot')) {
    link.onclick = event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey) return;
      event.preventDefault();
      photo.src = link.href;
      photo.alt = link.querySelector('img').alt;
      viewer.showModal();
    };
  }
  viewer.onclick = () => viewer.close();
}
const edition = document.querySelector('[data-pc]');
if (edition && matchMedia('(min-width: 950px) and (pointer: fine)').matches) {
  edition.href = edition.dataset.pc;
}
