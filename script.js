
const menuButton = document.querySelector('.menu-toggle');
const nav = document.querySelector('.main-nav');
function setMenuOpen(open) {
  nav.classList.toggle('open', open);
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? '關閉選單' : '開啟選單');
}

menuButton.addEventListener('click', () => setMenuOpen(!nav.classList.contains('open')));
nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setMenuOpen(false)));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    setMenuOpen(false);
    menuButton.focus();
  }
});

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: .12 });
document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

const counterObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const el = entry.target;
    const target = Number(el.dataset.count);
    const start = performance.now();
    const duration = 1100;
    function frame(now) {
      const progress = Math.min((now - start) / duration, 1);
      el.textContent = Math.floor(target * (1 - Math.pow(1 - progress, 3)));
      if (progress < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    counterObserver.unobserve(el);
  });
}, { threshold: .8 });
document.querySelectorAll('[data-count]').forEach(el => counterObserver.observe(el));

document.addEventListener('pointermove', e => {
  const glow = document.querySelector('.cursor-glow');
  glow.style.left = e.clientX + 'px';
  glow.style.top = e.clientY + 'px';
});

document.querySelectorAll('.course-card').forEach(card => {
  card.addEventListener('pointermove', e => {
    if (window.innerWidth < 900) return;
    const r = card.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - .5;
    const y = (e.clientY - r.top) / r.height - .5;
    card.style.transform = `perspective(900px) rotateY(${x * 5}deg) rotateX(${-y * 5}deg) translateY(-4px)`;
  });
  card.addEventListener('pointerleave', () => card.style.transform = '');
});

const modalData = {
  'modal-n3': ['N3 文法系統班','以相似文法比較為主軸，降低「每條都背過、放在一起卻不會選」的問題。',['易混句型比較','情境例句與口說練習','每週作業與個別回饋']],
  'modal-translation': ['N2 翻譯訓練','訓練從日文結構辨識、語意重組到自然中文表達的完整流程。',['長句拆解','語氣與主語判斷','直譯問題修正']],
  'modal-beginner': ['初級日文課程','適合零基礎或想重新打底的學習者，建立穩定且可持續的基礎。',['五十音與發音','基礎助詞與句型','生活會話練習']],
  'modal-talk': ['日文會話課程','以主題情境與即時修正，提升實際開口的速度與自然度。',['情境角色扮演','常用表達替換','發音與語氣調整']]
};
const dialog = document.querySelector('#courseModal');
document.querySelectorAll('.course-card').forEach(card => {
  card.addEventListener('click', () => {
    const [title, copy, list] = modalData[card.dataset.modal];
    dialog.querySelector('.modal-title').textContent = title;
    dialog.querySelector('.modal-copy').textContent = copy;
    dialog.querySelector('.modal-list').innerHTML = list.map(item => `<li>${item}</li>`).join('');
    dialog.showModal();
  });
});
dialog.querySelector('.modal-close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', e => {
  const r = dialog.getBoundingClientRect();
  if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
});
dialog.querySelector('.modal-action').addEventListener('click', () => dialog.close());

document.querySelectorAll('.work-tabs button').forEach(button => {
  button.addEventListener('click', () => {
    document.querySelector('.work-tabs button.active').classList.remove('active');
    button.classList.add('active');
    const filter = button.dataset.filter;
    document.querySelectorAll('.work-card').forEach(card => {
      card.classList.toggle('hidden', filter !== 'all' && card.dataset.category !== filter);
    });
  });
});

const escapeHtml = value => String(value).replace(/[&<>'"]/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;'
})[char]);

const videoGrid = document.querySelector('#videoGrid');
const videoToggle = document.querySelector('#videoToggle');
const visibleVideoCount = 6;
let allVideos = [];

function renderVideos(expanded = false) {
  // Preview different series without hiding the rest of the collection.
  const preferredIds = ['wHTQl64Xn1I', '6mmc_SjVC7U', 'of8CjLuAqp4', '8fSLPKZiXsg', 'FrXT8OMChF4', '-SO0HimxT4E', 'GIg0t907pKQ', 'wdhOE6IX-VA', '8vqlvhjr0Tg', 'rrVnR67863c', 'vBgrB8kxn8g', 'z6hsGozsl34', 'AG3pSFWNrj8', 'hJxBRk1gtrU', 'KMoccZB62wU', '36iHXYyEueA', 'tlTJGAlM-HY', 'EdnukwNIxts', 'lZICy2MnsWQ', 'PkYSPnbKlyA', 'TgB4eTcQhNo', 'YcUUhb4CxyY', '-V5piJzzPyI', 'NIuBUl-v_4k', 'y4xyk5LRAxw', 'RhRt73_hnZk', 'JhoSHmPRqRs'];
  const promoted = allVideos[0]?.youtubeId === 'vfZAlaoPvt0' ? [allVideos[0]] : [];
  const featured = allVideos.filter(item => item.featured);
  const preferred = preferredIds.map(id => allVideos.find(item => item.youtubeId === id)).filter(Boolean);
  const selection = new Set([...promoted, ...featured, ...preferred]);
  const previewVideos = [...selection, ...allVideos.filter(item => !selection.has(item))].slice(0, visibleVideoCount);
  const displayedVideos = expanded ? allVideos : previewVideos;
  videoGrid.innerHTML = displayedVideos.map(item => `
    <article class="video-card reveal">
      <div class="video-frame">
        ${item.platform === "instagram" ? `<a class="button ghost" style="display:flex;align-items:center;justify-content:center;height:100%;width:100%" href="${escapeHtml(item.source)}" target="_blank" rel="noopener noreferrer" aria-label="${escapeHtml(item.title)}：在 Instagram 觀看">在 Instagram 觀看 ↗</a>` : `<iframe src="https://www.youtube-nocookie.com/embed/${escapeHtml(item.youtubeId)}" title="${escapeHtml(item.title)}" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe>`}
      </div>
      <div class="video-copy">
        <span class="video-meta">${item.date ? escapeHtml(item.date) + " · " : ""}${escapeHtml(item.type)}</span>
        <h3>${escapeHtml(item.title)}</h3>
        <p>${escapeHtml(item.description)}</p>
        <a class="text-link" href="${escapeHtml(item.source || "https://www.youtube.com/watch?v=" + item.youtubeId)}" target="_blank" rel="noopener noreferrer">在 ${item.platform === "instagram" ? "Instagram" : "YouTube"} 觀看 ↗</a>
        ${item.instagramLyrics ? `<a class="text-link" href="${escapeHtml(item.instagramLyrics)}" target="_blank" rel="noopener noreferrer">在 Instagram 讀中日對照歌詞 ↗</a>` : ""}
      </div>
    </article>
  `).join('');

  const remaining = Math.max(allVideos.length - visibleVideoCount, 0);
  videoToggle.hidden = remaining === 0;
  videoToggle.setAttribute('aria-expanded', String(expanded));
  videoToggle.textContent = expanded ? '收合影片' : `查看全部系列・其餘 ${remaining} 部影片`;
  document.querySelectorAll('#videoGrid .reveal:not(.visible)').forEach(el => revealObserver.observe(el));
}

async function loadPreviewData() {
  try {
    const [lessonResponse, videoResponse] = await Promise.all([
      fetch('data/lessons.json?v=20261202'),
      fetch('data/daidai-videos.json?v=20261202')
    ]);
    if (!lessonResponse.ok || !videoResponse.ok) throw new Error('資料載入失敗');
    const lessons = await lessonResponse.json();
    const videos = await videoResponse.json();

    const latest = lessons.filter(item => item.featured).slice(0, 3);
    document.querySelector('#latestLessons').innerHTML = latest.map(item => `
      <article class="lesson-card reveal" data-level="${escapeHtml(item.level)}">
        <span class="lesson-meta">${escapeHtml(item.date)} · ${escapeHtml(item.category)} · ${escapeHtml(item.level)}</span>
        <h3>${escapeHtml(item.title)}</h3>
        <p>${escapeHtml(item.summary)}</p>
        <a class="lesson-link" href="${escapeHtml(item.source)}" target="_blank" rel="noopener noreferrer">閱讀教學原文 ↗</a>
      </article>
    `).join('');

    document.querySelector('#lessonArchive').innerHTML = lessons.map(item => `
      <article class="archive-item">
        <time datetime="${escapeHtml(item.dateIso)}">${escapeHtml(item.date)}</time>
        <span>${escapeHtml(item.category)} · ${escapeHtml(item.level)}</span>
        <strong>${escapeHtml(item.title)}</strong>
        <a href="${escapeHtml(item.source)}" target="_blank" rel="noopener noreferrer">查看 ↗</a>
      </article>
    `).join('');

    archiveToggle.dataset.closedLabel = `展開全部 ${lessons.length} 篇`;
    if (archiveToggle.getAttribute('aria-expanded') !== 'true') {
      archiveToggle.textContent = archiveToggle.dataset.closedLabel;
    }

    // Keep the calendar promotion first during October–November 2026 (Taipei).
    const promotionDate = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Taipei', year: 'numeric', month: '2-digit', day: '2-digit'
    }).format(new Date());
    const promotionActive = promotionDate >= '2026-10-01' && promotionDate < '2026-12-01';
    const calendarVideoId = 'vfZAlaoPvt0';
    allVideos = promotionActive
      ? [...videos.filter(item => item.youtubeId === calendarVideoId),
         ...videos.filter(item => item.youtubeId !== calendarVideoId)]
      : videos;
    renderVideos(false);

    document.querySelectorAll('.reveal:not(.visible)').forEach(el => revealObserver.observe(el));
  } catch (error) {
    document.querySelector('#latestLessons').innerHTML = '<p class="data-fallback">教學資料暫時無法載入，請稍後重新整理。</p>';
    videoGrid.innerHTML = '<p class="data-fallback">影片資料暫時無法載入，請稍後重新整理。</p>';
    videoToggle.hidden = true;
  }
}

const archiveToggle = document.querySelector('#archiveToggle');
archiveToggle.addEventListener('click', () => {
  const archive = document.querySelector('#lessonArchive');
  const open = archive.classList.toggle('open');
  archiveToggle.setAttribute('aria-expanded', String(open));
  archiveToggle.textContent = open ? '收合教學歸檔' : (archiveToggle.dataset.closedLabel || '展開全部教學');
});

videoToggle.addEventListener('click', () => {
  const expanded = videoToggle.getAttribute('aria-expanded') !== 'true';
  renderVideos(expanded);
});

loadPreviewData();
