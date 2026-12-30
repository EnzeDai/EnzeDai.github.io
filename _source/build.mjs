// Offline static generator. Markdown is trusted, author-controlled input.
import { mkdirSync, readdirSync, readFileSync, writeFileSync, existsSync, unlinkSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { marked } from './lib/marked.mjs';
import { icon } from './lib/icons.mjs';
import { site, papers, news, introduction, biography, experience } from './content/profile.mjs';

const source = path.dirname(fileURLToPath(import.meta.url));
const dist = path.basename(source) === '_source' ? path.dirname(source) : path.join(source,'dist');
const written = new Set();
const esc = (value='') => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const plain = html => html.replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();
const marker = '<!-- Enze Dai · generated page -->';
function save(file, data) {
  const output = path.join(dist, file);
  mkdirSync(path.dirname(output), {recursive:true});
  writeFileSync(output, data.replace(/^[ \t]+$/gm,'') + '\n');
  written.add(file);
}

function readPosts(type, lang) {
  const dir = path.join(source, 'content', type);
  if (!existsSync(dir)) return [];
  const files = readdirSync(dir).filter(n=>/^[a-z0-9-]+\.(en|zh)\.md$/.test(n));
  const slugs = new Set(files.map(n => n.split('.')[0]));
  const items = [];
  for (const slug of slugs) {
    const name = files.includes(`${slug}.${lang}.md`) ? `${slug}.${lang}.md` : files.find(n=>n.startsWith(slug+'.'));
    const file = readFileSync(path.join(dir,name),'utf8').replace(/\r\n/g,'\n').trim();
    const match = file.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
    if (!match) throw Error('Invalid Markdown header in '+name);
    const meta = {};
    for (const line of match[1].split('\n')) {
      const at = line.indexOf(':');
      if (at>0) meta[line.slice(0,at).trim()] = line.slice(at+1).trim();
    }
    if (meta.draft==='true' || (!site.showSamples && meta.sample==='true')) continue;
    if (!meta.title || !/^\d{4}-\d{2}-\d{2}$/.test(meta.date) || isNaN(Date.parse(meta.date))) throw Error('Expected title and YYYY-MM-DD in '+name);
    const original = name.split('.')[1];
    const html = marked.parse(match[2].trim());
    const text = plain(html);
    const min = Math.max(1,Math.ceil(original==='zh'?text.length/400:text.split(/\s+/).length/220));
    const filePath = (type==='blog'?'blogs/':'thoughts/')+slug+'/index.html';
    items.push({...meta, slug, type, min, html, text, original, filePath, sample:meta.sample==='true'});
  }
  return items.sort((a,b)=>b.date.localeCompare(a.date));
}
for (const lang of ['en','zh']) build(lang);
function build(lang){
  const zh=lang==='zh';
  const t=(a,b)=>zh?b:a;
  const base=t('','zh/');
  const other=t('zh/','');
  const locale=t('en','zh-CN');
  const blog=readPosts('blog',lang), thoughts=readPosts('thoughts',lang);
  const nav = {
    home: [t('Home','首页'),'index.html'],
    research: [t('Publications','学术论文'),'research/index.html'],
    blog: [t('Blog','博客'),'blogs/index.html'],
    thoughts: [t('Thoughts','想法'),'thoughts/index.html'],
    about: [t('About','关于我'),'about/index.html']
  };
  const time = value => {
    const date = new Date(value.length===7?value+'-01':value);
    if(zh) return '<time datetime="'+value+'">'+value.slice(0,4)+'年'+Number(value.slice(5,7))+'月'+(value.length>7?Number(value.slice(8))+'日':'')+'</time>';
    const options={year:'numeric',month:zh?'numeric':'short',timeZone:'UTC'};
    if(value.length>7) options.day='numeric';
    return `<time datetime="${value}">${date.toLocaleDateString(locale,options)}</time>`;
  };
  const minutes = post => t(post.min+' min read','阅读约 '+post.min+' 分钟');
  const sample = post => post.sample ? `<span class="sample">${t('Sample','示例')}</span>` : '';
  const noPosts = t('No posts yet.','暂时还没有文章。');
  const description=t('Enze Dai (Orlando), Ph.D. candidate in Computer Science at Monash University. Research on fuzzing and agentic AI, essays and short notes.','Enze Dai（Orlando），蒙纳士大学计算机科学博士生。这里记录我的模糊测试与智能体研究、博客和日常想法。');
  const all = [...blog, ...thoughts].sort((a,b)=>b.date.localeCompare(a.date));
  const index = [
    ...Object.entries(nav).map(([key,[title,url]])=>({title,url,category:site.name,text:key==='about'?[...biography[lang],...experience.flatMap(group=>group.rows.flat())].map(plain).join(' '):key==='research'?'fuzzing agentic AI harness engineering 模糊测试 智能体 安全':key==='home'?description:''})),
    ...all.map(p=>({title:p.title,category:nav[p.type][0],url:p.filePath,text:p.topic+' '+p.text})),
    ...papers.map(p=>({title:p.title,category:p.venue+' '+(p.year||''),url:nav.research[1]+'#'+p.id,text:p.authors+' '+(p.award||'')}))
  ];
  save('assets/search-'+lang+'.js','window.siteIndex = '+JSON.stringify(index)+';');
  let root, local;
  const url = key=>local+nav[key][1];
  const img = file=>root+'assets/img/'+esc(file);
  const contacts = () => `<div class="contacts">
    <a href="mailto:${esc(site.email)}" title="${esc(site.email)}">${icon('mail')}<span class="email-text">${esc(site.email)}</span><span class="email-short">${t("Email","邮箱")}</span></a>
    <a href="${esc(site.scholar)}">${icon('scholar')}${t('Google Scholar','谷歌学术')}</a>
    <a href="${esc(site.github)}">${icon('github')}GitHub</a>
  </div>`;
  const art=()=>`<div class="coast"><img src="${img('apostles-coast.webp')}" width="1731" height="909" fetchpriority="high" alt="${t('Sketch of the Twelve Apostles on the Great Ocean Road in Victoria, Australia','澳大利亚维多利亚州大洋路十二使徒岩海岸素描')}"></div>`;

  const visits=()=>!site.visitEndpoint?'':`
  <section class="visits" id="visitors" aria-labelledby="visit-title">
    <div class="section-head">
      <h2 id="visit-title">${t('Visitor locations','访问来源')}</h2>
      <div class="visit-actions"><button type="button" id="visit-refresh">${t('Refresh','刷新')}</button>
      <button type="button" id="visit-download" disabled>${t('Export CSV','导出 CSV')}</button></div>
    </div>
    <div class="visit-grid">
      <div class="visit-map" id="visit-map" aria-hidden="true"></div>
      <div class="geography">
        <div class="metrics" aria-live="polite">
          <div><strong id="visit-total">—</strong>${t('Visits','累计访问')}</div>
          <div><strong id="visit-countries">—</strong>${t('Countries & regions','国家和地区')}</div>
        </div>
        <p id="visit-notice" role="status">${t('Loading visit counts…','正在读取访问统计…')}</p>
        <div id="locations" hidden>
          <table><thead><tr><th scope="col">${t('Country or region','国家或地区')}</th><th scope="col">${t('Visits','访问次数')}</th></tr></thead><tbody id="visit-list"></tbody></table>
        </div>
      </div>
    </div>
    <p class="visit-info">${t('IP-based locations are approximate. A new visit starts after 30 minutes of inactivity. Only regional totals are stored. Some small island countries are excluded.', '按 IP 估算来源地，仅保存各地区的累计次数。间隔 30 分钟再打开页面计为新访问。部分小型岛国暂不统计。')}</p>
  </section>`;

  function page(key,body,post) {
    const route=post?.filePath||nav[key][1];
    root='../'.repeat((base+route).split('/').length-1)||'./';
    local=root+base;
    const title=(post?.title||nav[key][0])+' · '+site.name+t('',' 中文');
    const desc=post?.summary||description;
    const canonical=site.url+'/'+(base+route).replace(/index\.html$/,'');
    const search=t('Search','搜索');
    const menu=t('Menu','菜单');
    const altLocale=t('zh-CN','en');
    const theme=t('Switch to dark mode','切换到深色模式');
    const close=t('Close','关闭');
    save(base+route,`<!doctype html>
${marker}
<html lang="${locale}" data-base="${local}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(key==='home'? t('Enze Dai (Orlando) | Monash University','Enze Dai (Orlando) | 蒙纳士大学'):title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="icon" href="${root}favicon.ico" sizes="16x16 32x32 48x48">
<link rel="icon" href="${img('monash-32.png')}" type="image/png" sizes="32x32">
<link rel="icon" href="${img('monash-crest.svg')}" type="image/svg+xml" sizes="any">
<link rel="apple-touch-icon" href="${img('monash-180.png')}" sizes="180x180">
<link rel="canonical" href="${esc(canonical)}">
<link rel="alternate" hreflang="${altLocale}" href="${root+other+route}">
<link rel="alternate" type="application/rss+xml" title="${site.name}" href="${local}feed.xml">
<meta property="og:title" content="${esc(post?.title||site.name)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${site.url}/assets/img/${esc(post?.cover||'apostles-coast.webp')}">
<script>try{if(localStorage.getItem('enze-theme')==='dark')document.documentElement.dataset.theme='dark'}catch{}</script>
<link rel="preload" href="${root}assets/fonts/dm-sans.woff2" as="font" crossorigin>
<link rel="stylesheet" href="${root}assets/site.css">
<script src="${root}assets/search-${lang}.js" defer></script>
<script src="${root}assets/site.js" defer></script>
${site.visitEndpoint && key==='home'?`<script src="${root}assets/world-map.js" defer></script>`:''}
${site.visitEndpoint?`<script src="${root}assets/visits.js" data-api="${esc(site.visitEndpoint)}" data-live="${esc(site.url)}" data-preview="${esc(site.previewOrigin)}" defer></script>`:''}
</head>
<body class="page-${key}${post?' detail':''}" id="top">
<a href="#main" class="skip">${t('Skip to content','跳到正文')}</a>
<header class="site-header">
  <div class="wrap navbar">
    <button id="menu" aria-expanded="false" aria-controls="nav" aria-label="${menu}">${icon('menu')}${icon('close')}<span>${nav[key][0]}</span></button>
    <nav aria-label="${t('Main','主导航')}" id="nav">${Object.entries(nav).map(([id,[label]])=>`<a href="${url(id)}" ${id===key?'aria-current="page"':''}>${label}</a>`).join('')}</nav>
    <div class="controls">
      <button id="search" title="${search} (/)" aria-label="${search}" aria-haspopup="dialog">${icon('search')}</button>
      <button id="theme" aria-label="${theme}" title="${theme}">${icon('moon')}${icon('sun')}</button>
      <a class="language" href="${root+other+route}" hreflang="${altLocale}" lang="${altLocale}">${t('中文','EN')}</a>
    </div>
  </div>
</header>
<main id="main" class="wrap">${body()}</main>
<footer class="wrap"><span>© ${new Date().getUTCFullYear()} ${site.name}</span>${site.visitEndpoint?`<a class="visit-link" href="${url('home')}#visitors">${t('Visitor map','访问地图')}</a>`:''}<a href="${local}feed.xml">${icon('rss')}RSS</a><a href="#top">${t('Back to top','回到顶部')}</a></footer>
<dialog id="finder" aria-label="${search}">
  <form method="dialog">${icon('search')}<input aria-label="${search}" type="search" autofocus placeholder="${t('Search papers, posts and thoughts…','搜索论文、博客和想法…')}"><button aria-label="${close}">${icon('close')}</button></form>
  <div id="results" aria-live="polite"></div>
</dialog>
</body>
</html>`);
  }
  const heading=(key,title,more)=>`<div class="section-head"><h2>${title}</h2><a href="${url(key)}">${more}</a></div>`;
  const blogRow=(p,compact=false)=>`<a class="blog-row" href="${local+p.filePath}">
    ${p.cover?`<div class="cover"><img alt="" width="960" height="640" src="${img(p.cover)}"></div>`:''}
    <div><h3 lang="${p.original}">${esc(p.title)}</h3>
    ${compact?'':`<p>${esc(p.summary)}</p>`}
    <div class="meta">${time(p.date)}<span>${minutes(p)}</span>${sample(p)}</div></div>
  </a>`;
  const preview = p=> `<li><a href="${local+p.filePath}"><div class="meta">${time(p.date)}${sample(p)}</div><p lang="${p.original}">${esc(p.preview||p.text)}</p></a></li>`;
  const updates = ()=>`<section class="updates" id="news">
    <div class="section-head"><h2>${t('News','学术动态')}</h2></div>
    <ul>${news.map(([date,id,en,cn])=>`<li>${time(date)}<p>${esc(t(en,cn)).replace(/^(WingMuzz|TwinFuzz)/,`<a href="${url('research')}#${id}">$1</a>`)}</p></li>`).join('')}</ul>
  </section>`;
  const featured = site.featured.map(id=>papers.find(p=>p.id===id)).filter(Boolean);
  function home(){
    return `<section class="profile" id="about-me">
    <div class="intro">
      <h1>${site.name} <span>(Orlando)</span></h1>
      ${introduction[lang].map(s=>`<p>${s}</p>`).join('')}
      ${contacts()}
    </div>
    ${art()}
  </section>
  <div class="academic">
    <section class="selected" id="publications">
      ${heading('research',t('Selected publications','代表论文'),t('All publications','全部论文'))}
      ${featured.map(p=>publication(p,true)).join('')}
      ${featured.some(p=>p.authors.includes('*'))?`<p class="small equal">${t('* Equal contribution','* 表示同等贡献')}</p>`:''}
    </section>
    ${updates()}
  </div>
  ${blog.length||thoughts.length?`<div class="recent">
    <section>
      ${heading('blog',t('Latest posts','最新博客'),t('All posts','全部博客'))}
      <div class="blog-list">${blog.slice(0,2).map(p=>blogRow(p,true)).join('')||noPosts}</div>
    </section>
    <section>
      ${heading('thoughts',t('Thoughts','最近的想法'),t('All thoughts','全部想法'))}
      <ol class="timeline">${thoughts.slice(0,2).map(preview).join('')||`<li>${t('No thoughts yet.','暂时还没有想法。')}</li>`}</ol>
    </section>
  </div>`:''}
  ${visits()}`;
  }

  const headingPage = (key,sub) => `<header class="page-title"><h1>${nav[key][0]}</h1><p>${sub}</p></header>`;
  const linkTools = p=>`<div class="tools"><button class="copy" data-copy="${p.filePath?local+p.filePath:'#'+p.id}">${icon('copy')}<span>${t('Copy link','复制链接')}</span></button></div>`;
  const filters = items=>{
    const topics=[...new Set(items.map(p=>p.topic).filter(Boolean))];
    return topics.length>1 ? `<div class="filters" role="group" aria-label="${t('Filter by topic','按主题筛选')}"><button aria-pressed="true" data-filter="">${t('All','全部')}</button>${topics.map(topic=>`<button aria-pressed="false" data-filter="${esc(topic)}">${esc(topic)}</button>`).join('')}</div>` : '';
  };
  page('blog',()=>`<div class="column archive">
    ${headingPage('blog',t('Longer pieces on research, reading, and writing.','关于研究、阅读和写作的长文。'))}
    ${filters(blog)}
    <div class="blog-list">${blog.map(p=>`<article data-topic="${esc(p.topic)}">${blogRow(p)}</article>`).join('')||noPosts}</div>
  </div>`);
  page('thoughts',()=>`<div class="column short">
    ${headingPage('thoughts',t('Short notes, open questions, and things I notice along the way.','灵光一闪的念头、还没想明白的问题，以及一些日常观察。'))}
    ${filters(thoughts)}
    ${thoughts.map(p=>`<article class="entry" data-topic="${esc(p.topic)}"><div class="meta">${time(p.date)}<span>${esc(p.topic)}</span>${sample(p)}</div>
      <h2><a href="${local+p.filePath}">${esc(p.title)}</a></h2><div class="prose" lang="${p.original}">${p.html}</div>${linkTools(p)}</article>`).join('')||t('No thoughts yet.','暂时还没有想法。')}
  </div>`);

  for (const list of [blog,thoughts]) list.forEach((post,i)=>{
    const next=list[(i+1)%list.length];
    page(post.type,()=>`<article class="column reading">
      <a href="${url(post.type)}" class="parent">${nav[post.type][0]}</a>
      <h1 lang="${post.original}">${esc(post.title)}</h1>
      <div class="meta">${time(post.date)}<span>${esc(post.topic)}</span>${post.type==='blog'?`<span>${minutes(post)}</span>`:''}${sample(post)}</div>
      ${post.cover?`<img class="feature" src="${img(post.cover)}" width="960" height="640" alt="">`:''}
      <div class="prose" lang="${post.original}">${post.html}</div>
      ${linkTools(post)}
      ${next!==post?`<div class="next"><p>${t('Read next','继续阅读')}</p><a href="${local+next.filePath}">${esc(next.title)}</a></div>`:''}
    </article>`,post);
  });

  function bibtex(p){
    const fields = {
      title:'{'+p.title+'}',
      author:p.authors.replaceAll('*','').replaceAll(', ',' and '),
      journal:p.journal, booktitle:p.booktitle, year:p.year,
      volume:p.volume, number:p.number, pages:p.pages, doi:p.doi
    };
    const entries=Object.entries(fields).filter(([,value])=>value).map(([field,value])=>`  ${field} = {${value}}`);
    return `@${p.booktitle?'inproceedings':'article'}{${p.id}${p.year},\n${entries.join(',\n')}\n}`;
  }
  function publication(p,compact=false){
    const href=p.doi?'https://doi.org/'+p.doi:`https://scholar.google.com/scholar?q=${encodeURIComponent(p.title)}`;
    const pdf=p.pdf?root+'assets/papers/'+p.pdf:p.fulltext;
    const authors=esc(p.authors).replace('Enze Dai','<strong>Enze Dai</strong>');
    return `<article class="publication" id="${esc(p.id)}">
      <div class="venue"><strong>${esc(p.venue)} ${p.year||''}</strong>${compact||!p.rank?'':'<span>'+esc(p.rank)+'</span>'}</div>
      <div class="reference">
        <h3 lang="en"><a href="${compact?url('research')+'#'+p.id:href}">${esc(p.title)}</a></h3>
        <p lang="en">${authors}</p>
        ${compact?'':`<p class="source" lang="en">${esc(p.journal||p.booktitle||'')}</p>`}
        ${p.award?`<div class="award">${icon('award')}${esc(p.award)}</div>`:''}
        <div class="paper-links">
          ${pdf?`<a href="${pdf}">PDF</a>`:''}
          <a href="${href}">${p.doi?'DOI':'Google Scholar'}</a>
          <button class="cite" aria-controls="bib-${p.id}" aria-expanded="false">BibTeX</button>
          ${compact?'':linkTools(p)}
        </div>
        <div id="bib-${p.id}" class="bib" hidden><pre>${esc(bibtex(p))}</pre><div class="tools"><button data-bib="bib-${p.id}">${icon('copy')}<span>${t('Copy BibTeX','复制 BibTeX')}</span></button></div></div>
      </div>
    </article>`;
  }
  page('home',home);

  page('research',()=>`<div class="column wide">
    ${headingPage('research',t('Research on software testing, security, and AI.','我的研究方向包括软件测试、安全和人工智能。'))}
    <div class="interests" id="research-interests">
      <section id="fuzzing"><h2>${t('Fuzzing','模糊测试')}</h2><p>${t('Protocol fuzzing and the theory of fuzzing.','协议模糊测试与模糊测试理论。')}</p></section>
      <section id="agents"><h2>${t('Agentic AI','智能体 AI')}</h2><p>${t('Harness engineering and the safety of AI agents.','智能体的运行环境工程（Harness Engineering）与安全问题。')}</p></section>
    </div>
    <section id="papers"><div class="section-head"><h2>${t('Journal and conference papers','期刊与会议论文')}</h2><a href="${esc(site.scholar)}">${t('Google Scholar','谷歌学术')}</a></div>
      <p class="small">${t('* Equal contribution','* 表示同等贡献')}</p>
      ${papers.map(p=>publication(p)).join('')}
    </section>
  </div>`);
  page('about',()=>`<div class="column wide">
    <header class="page-title"><h1>${t('About me','关于我')}</h1></header>
    <div class="bio"><div>${biography[lang].map(p=>`<p>${p}</p>`).join('')}${contacts()}</div>${art()}</div>
    <div class="experience">${experience.map(g=>`<section${g.id?` id="${esc(g.id)}"`:''}><h2>${t(...g.name)}</h2>${g.rows.map(([en,sub,cn,detail])=>`<h3>${t(en,cn)}</h3><p>${t(sub,detail)}</p>`).join('')}</section>`).join('')}</div>
  </div>`);

  const link=site.url+'/'+base;
  save(base+'feed.xml',`<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel><title>${site.name} · ${t('Blog &amp; thoughts','博客与想法')}</title><link>${link}</link>
<description>${esc(description)}</description><language>${locale}</language>
${all.filter(p=>!p.sample).map(p=>{
    const address=link+p.filePath.replace('index.html','');
    return `<item><title>${esc(p.title)}</title><link>${address}</link><guid>${address}</guid><pubDate>${new Date(p.date).toUTCString()}</pubDate><description>${esc(p.html)}</description></item>`;
  }).join('\n')}
</channel></rss>`);
}

// Remove only pages this generator wrote for posts that are now hidden or deleted.
for(const folder of ['blogs','thoughts','zh/blogs','zh/thoughts']) {
  for(const entry of readdirSync(path.join(dist,folder),{withFileTypes:true})) {
    if(!entry.isDirectory()||!/^[a-z0-9-]+$/.test(entry.name)) continue;
    const rel=folder+'/'+entry.name+'/index.html', out=path.join(dist,rel);
    if(!written.has(rel) && existsSync(out) && readFileSync(out,'utf8').startsWith('<!doctype html>\n'+marker)) unlinkSync(out);
  }
}
console.log(`Built ${[...written].filter(f=>f.endsWith('.html')).length} pages in ${dist}`);
