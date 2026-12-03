  // Menu aktif dan garis bilangan mengikuti bagian yang sedang dilihat
  const links = document.querySelectorAll('header nav a, .rail a');
  const railLinks = document.querySelectorAll('.rail a');
  const rail = document.querySelector('.rail');
  const ids = ['about','experience','projects','skills','achievements','training','contact'];
  const secs = ids.map(id => document.getElementById(id));
  function spy(){
    document.body.classList.toggle('scrolled', window.scrollY > 80);
    const y = window.scrollY + window.innerHeight * 0.3;
    let idx = -1;
    secs.forEach((s, k) => { if (s.offsetTop <= y) idx = k; });
    const atEnd = window.innerHeight + window.scrollY >= document.body.scrollHeight - 4;
    if (atEnd) idx = ids.length - 1;
    const shown = Math.max(idx, 0);
    links.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + ids[shown]));
    railLinks.forEach((a, k) => a.classList.toggle('done', k < shown));
    let v = 0;
    if (atEnd || idx === ids.length - 1) v = 1;
    else if (idx >= 0) v = (idx + (y - secs[idx].offsetTop) / (secs[idx + 1].offsetTop - secs[idx].offsetTop)) / (ids.length - 1);
    rail.style.setProperty('--p', Math.max(0, Math.min(1, v)).toFixed(3));
  }
  window.addEventListener('scroll', spy, {passive:true});
  window.addEventListener('resize', spy);
  spy();
  // Slider dashboard
  const slider = document.querySelector('.slider');
  const tabBtns = document.querySelectorAll('.tabs button');
  const prevBtn = document.querySelector('.slider-wrap .prev');
  const nextBtn = document.querySelector('.slider-wrap .next');
  const total = 3;
  const cur = () => Math.round(slider.scrollLeft / slider.clientWidth);
  function goTo(i){
    i = Math.max(0, Math.min(total - 1, i));
    slider.scrollTo({left: i * slider.clientWidth, behavior: 'smooth'});
  }
  function sync(){
    const i = cur();
    tabBtns.forEach((b, k) => b.setAttribute('aria-pressed', k === i ? 'true' : 'false'));
    prevBtn.disabled = i === 0;
    nextBtn.disabled = i === total - 1;
  }
  slider.addEventListener('scroll', sync, {passive:true});
  tabBtns.forEach(b => b.addEventListener('click', () => goTo(+b.dataset.i)));
  document.querySelectorAll('.hot').forEach(b => b.addEventListener('click', () => goTo(+b.dataset.go)));
  prevBtn.addEventListener('click', () => goTo(cur() - 1));
  nextBtn.addEventListener('click', () => goTo(cur() + 1));
  slider.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') { e.preventDefault(); goTo(cur() + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(cur() - 1); }
  });
  // Geser dengan mouse
  let down = false, startX = 0, startLeft = 0, moved = 0;
  slider.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'mouse') return;
    down = true; moved = 0; startX = e.clientX; startLeft = slider.scrollLeft;
  });
  window.addEventListener('pointermove', e => {
    if (!down) return;
    const dx = e.clientX - startX;
    moved = Math.max(moved, Math.abs(dx));
    if (moved > 6) { slider.classList.add('drag'); slider.scrollLeft = startLeft - dx; }
  });
  window.addEventListener('pointerup', () => {
    if (!down) return;
    down = false;
    if (slider.classList.contains('drag')) {
      slider.classList.remove('drag');
      goTo(cur());
    }
  });
  slider.addEventListener('click', e => { if (moved > 6) { e.stopPropagation(); e.preventDefault(); moved = 0; } }, true);
  sync();
  // Pengalaman: linimasa logo, panel bento, galeri foto, dan lightbox
  const tns = Array.from(document.querySelectorAll('.tn'));
  const xpanels = Array.from(document.querySelectorAll('.xpanel'));
  const tl = document.querySelector('.tl');
  function showX(i, focus){
    tns.forEach((t, k) => {
      t.classList.toggle('on', k === i);
      t.classList.toggle('done', k < i);
      t.setAttribute('aria-selected', k === i ? 'true' : 'false');
      t.tabIndex = k === i ? 0 : -1;
    });
    xpanels.forEach((pn, k) => {
      pn.hidden = k !== i;
      if (k === i) { pn.classList.remove('rise'); void pn.offsetWidth; pn.classList.add('rise'); }
    });
    tl.style.setProperty('--p', (i / (tns.length - 1)).toFixed(3));
    if (focus) tns[i].focus();
  }
  tns.forEach((t, i) => {
    t.addEventListener('click', () => showX(i));
    t.addEventListener('keydown', e => {
      const next = e.key === 'ArrowRight' || e.key === 'ArrowDown';
      const prev = e.key === 'ArrowLeft' || e.key === 'ArrowUp';
      if (!next && !prev) return;
      e.preventDefault();
      showX((i + (next ? 1 : -1) + tns.length) % tns.length, true);
    });
  });

  const lb = document.getElementById('lb');
  const lbImg = document.getElementById('lbImg');
  const lbCap = document.getElementById('lbCap');
  const lbPrev = lb.querySelector('.lbx-prev');
  const lbNext = lb.querySelector('.lbx-next');
  let lbItems = [], lbIdx = 0;
  function renderLb(){
    const it = lbItems[lbIdx];
    lbImg.src = it.src; lbImg.alt = it.alt; lbCap.textContent = it.cap;
    lbPrev.hidden = lbNext.hidden = lbItems.length < 2;
  }
  function openLb(items, k){
    lbItems = items; lbIdx = k; renderLb();
    lb.hidden = false; document.body.style.overflow = 'hidden';
    lb.querySelector('.lbx-close').focus();
  }
  function closeLb(){ lb.hidden = true; document.body.style.overflow = ''; }
  function stepLb(d){ lbIdx = (lbIdx + d + lbItems.length) % lbItems.length; renderLb(); }
  lb.querySelector('.lbx-close').addEventListener('click', closeLb);
  lbPrev.addEventListener('click', () => stepLb(-1));
  lbNext.addEventListener('click', () => stepLb(1));
  lb.addEventListener('click', e => { if (e.target === lb) closeLb(); });
  document.addEventListener('keydown', e => {
    if (lb.hidden) return;
    if (e.key === 'Escape') closeLb();
    if (e.key === 'ArrowLeft' && lbItems.length > 1) stepLb(-1);
    if (e.key === 'ArrowRight' && lbItems.length > 1) stepLb(1);
  });

  xpanels.forEach(pn => {
    const vis = Array.from(pn.querySelectorAll('.ph img'));
    if (!vis.length) return;
    const extra = Array.from(pn.querySelectorAll('.psrc img'));
    const items = vis.concat(extra).map(im => ({src: im.src, alt: im.alt, cap: im.dataset.cap || ''}));
    pn.querySelectorAll('.ph').forEach((b, k) => b.addEventListener('click', () => openLb(items, k)));
  });
  // Pencapaian: lihat dokumen dalam lightbox
  const certImgs = Array.from(document.querySelectorAll('.athumb img'));
  const certItems = certImgs.map(im => ({src: im.src, alt: im.alt, cap: im.dataset.cap || ''}));
  document.querySelectorAll('.athumb').forEach((b, k) => b.addEventListener('click', () => openLb(certItems, k)));
// Slider kecil di kartu Pencapaian (sertifikat + foto)
document.querySelectorAll('.aslider-wrap').forEach(w => {
  const sl = w.querySelector('.aslider');
  const n = sl.children.length;
  const prev = w.querySelector('.aprev');
  const next = w.querySelector('.anext');
  const dots = w.querySelectorAll('.adots i');
  const cur = () => Math.round(sl.scrollLeft / sl.clientWidth);
  const go = i => sl.scrollTo({left: Math.max(0, Math.min(n - 1, i)) * sl.clientWidth, behavior: 'smooth'});
  function sync(){
    const i = cur();
    prev.disabled = i === 0;
    next.disabled = i === n - 1;
    dots.forEach((d, k) => d.classList.toggle('on', k === i));
  }
  sl.addEventListener('scroll', sync, {passive: true});
  prev.addEventListener('click', () => go(cur() - 1));
  next.addEventListener('click', () => go(cur() + 1));
  sl.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') { e.preventDefault(); go(cur() + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(cur() - 1); }
  });
  sync();
});
