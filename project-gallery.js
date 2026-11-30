(() => {
  const galleries = document.querySelectorAll('.project-media, [data-gallery]');

  galleries.forEach((gallery) => {
    const images = [...gallery.querySelectorAll('img')];

    if (images.length < 2) {
      gallery.classList.add('project-media-single');
      return;
    }

    let current = 0;
    const title = gallery.dataset.galleryLabel || gallery.closest('.project-record')?.querySelector('h2')?.textContent?.trim() || '内容';
    const controls = document.createElement('div');
    const previous = document.createElement('button');
    const next = document.createElement('button');
    const counter = document.createElement('span');

    gallery.classList.add('is-gallery');
    gallery.tabIndex = 0;
    gallery.setAttribute('role', 'region');
    gallery.setAttribute('aria-label', `${title} 图片画廊`);

    previous.type = 'button';
    previous.textContent = '←';
    previous.setAttribute('aria-label', '上一张图片');
    next.type = 'button';
    next.textContent = '→';
    next.setAttribute('aria-label', '下一张图片');
    counter.setAttribute('aria-live', 'polite');

    controls.className = 'project-gallery-controls';
    controls.append(previous, counter, next);
    gallery.append(controls);

    function show(index) {
      current = (index + images.length) % images.length;
      images.forEach((image, imageIndex) => {
        const active = imageIndex === current;
        image.classList.toggle('is-active', active);
        image.setAttribute('aria-hidden', String(!active));
      });
      counter.textContent = `${current + 1} / ${images.length}`;
    }

    previous.addEventListener('click', () => show(current - 1));
    next.addEventListener('click', () => show(current + 1));
    gallery.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        show(current - 1);
      }
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        show(current + 1);
      }
    });

    show(0);
  });
})();
