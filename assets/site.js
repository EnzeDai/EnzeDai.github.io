(() => {
  'use strict';
  const doc = document.documentElement;
  const t = (en, zh) => doc.lang === 'en' ? en : zh;
  const get = id => document.getElementById(id);
  const menu = get('menu'), nav = get('nav'), theme = get('theme');
  const dialog = get('finder'), input = dialog.querySelector('input'), results = get('results');

  // Preserve bookmarks to sections that were on the original single-page site.
  function oldBookmark() {
    if (!document.body.classList.contains('page-home')) return;
    const hash = location.hash;
    const page = hash === '#research-interests' ? 'research'
      : ['#education', '#award', '#internship', '#services'].includes(hash) ? 'about' : '';
    if (page) location.replace(page + '/index.html' + hash);
  }
  oldBookmark();
  window.addEventListener('hashchange', oldBookmark);

  function setMenu(open) {
    menu.setAttribute('aria-expanded',String(open));
    nav.classList.toggle('open',open);
  }
  menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  document.addEventListener('click',event=>{
    if(!menu.contains(event.target)) setMenu(false);
  });
  document.addEventListener('focusin',event=>{
    if(!event.target.closest('.navbar')) setMenu(false);
  });

  function updateTheme() {
    const dark=doc.dataset.theme==='dark';
    theme.title=dark?t('Switch to light mode','切换到浅色模式'):t('Switch to dark mode','切换到深色模式');
    theme.setAttribute('aria-label',theme.title);
  }
  updateTheme();
  theme.addEventListener('click',()=>{
    doc.dataset.theme=doc.dataset.theme==='dark'?'light':'dark';
    try {localStorage.setItem('enze-theme',doc.dataset.theme)} catch {}
    updateTheme();
  });

  const langLink = document.querySelector('.language');
  const langPage = langLink.getAttribute('href');
  function syncAnchor() {langLink.href=langPage+location.hash;}
  syncAnchor();
  window.addEventListener('hashchange',syncAnchor);

  const filters = document.querySelectorAll('[data-filter]');
  filters.forEach(button=>button.addEventListener('click',()=>{
    filters.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
    const topic=button.dataset.filter;
    document.querySelectorAll('[data-topic]').forEach(article=>{
      article.hidden=topic!=='' && article.dataset.topic!==topic;
    });
  }));

  document.querySelectorAll('.cite').forEach(button=>button.addEventListener('click',()=>{
    const box=get(button.getAttribute('aria-controls'));
    box.hidden=!box.hidden;
    button.setAttribute('aria-expanded',String(!box.hidden));
  }));

  document.querySelectorAll('[data-copy], [data-bib]').forEach(button=>{
    const label=button.querySelector('span'), initial=label.textContent;
    let timer;
    button.addEventListener('click',async()=>{
      const address = button.dataset.bib ? get(button.dataset.bib).querySelector('pre').textContent : new URL(button.dataset.copy,location.href).href;
      try {
        await navigator.clipboard.writeText(address);
        label.textContent=t('Copied','已复制');
        clearTimeout(timer);
        timer=setTimeout(()=>{label.textContent=initial},1800);
      } catch {
        window.prompt(initial,address);
      }
    });
  });

  function find() {
    results.replaceChildren();
    const terms=input.value.trim().toLowerCase().split(/\s+/);
    const found=(window.siteIndex || []).filter(item=>{
      const haystack=(item.title+' '+item.category+' '+item.text).toLowerCase();
      return terms.every(term=>haystack.includes(term));
    });
    if(!found.length) results.textContent=t('No results. Try a different word.','没有找到相关内容，请换个关键词。');
    for(const item of found){
      const a=document.createElement('a');
      a.href=doc.dataset.base+item.url;
      const type=document.createElement('span');
      type.textContent=item.category;
      a.append(type,document.createTextNode(item.title));
      a.addEventListener('click',()=>dialog.close());
      results.append(a);
    }
  }
  function openSearch() {
    setMenu(false);
    input.value='';
    find();
    dialog.showModal();
    input.focus();
  }
  get('search').addEventListener('click',openSearch);
  input.addEventListener('input',find);
  input.addEventListener('keydown',e=>{
    if(e.isComposing) return;
    if(e.key==='Enter'){
      e.preventDefault();
      results.querySelector('a')?.click();
    }
  });
  dialog.addEventListener('click',event=>{
    if(event.target===dialog) dialog.close();
  });
  document.addEventListener('keydown',e=>{
    if(dialog.open){
      if(e.key==='ArrowDown'||e.key==='ArrowUp'){
        e.preventDefault();
        const list=[input,...results.querySelectorAll('a')];
        const step=e.key==='ArrowDown'?1:-1;
        list[(list.indexOf(document.activeElement)+step+list.length)%list.length].focus();
      }
      return;
    }
    if (e.key==='Escape' && nav.classList.contains('open')) {
      setMenu(false); menu.focus();
    }
    if((e.key==='/' && !e.metaKey && !e.ctrlKey) || ((e.metaKey||e.ctrlKey) && e.key==='k')){
      e.preventDefault(); openSearch();
    }
  });
})();
