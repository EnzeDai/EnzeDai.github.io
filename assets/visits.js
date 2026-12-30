(() => {
  'use strict';
  const { api, live, preview } = document.currentScript.dataset;
  const root = document.getElementById('visitors');
  const el = id => document.getElementById(id);
  const locale = document.documentElement.lang;
  const t = (en, zh) => locale.startsWith('zh') ? zh : en;
  const allowed = location.origin === live || location.origin === preview;
  const optOut = navigator.doNotTrack === '1' || navigator.globalPrivacyControl === true;
  const storageKey = 'enze-last-visit';
  const idle = 30 * 60 * 1000;
  const format = new Intl.NumberFormat(locale);
  const names = typeof Intl.DisplayNames === 'function' ? new Intl.DisplayNames([locale],{type:'region'}) : null;
  const name = code => code === 'ZZ' ? t('Unknown location','未能定位') : names?.of(code) || code;
  let rows = [], busy = false;
  let lastSeen = 0;
  const map = counts => {
    if (root && window.renderVisitMap) {
      window.renderVisitMap(el('visit-map'),counts,t('en','zh'));
    }
  };
  function render(counts) {
    rows = Object.entries(counts).filter(([code,n])=>/^[A-Z]{2}$/.test(code) && Number.isSafeInteger(n) && n>0)
      .sort((a,b)=>b[1]-a[1] || a[0].localeCompare(b[0]));
    const total = rows.reduce((n,row)=>n+row[1],0);
    const regions = rows.filter(([code])=>code!=='ZZ').length;
    el('visit-total').textContent = format.format(total);
    el('visit-countries').textContent = format.format(regions);
    el('visit-list').replaceChildren();
    for (const [code,n] of rows) {
      const tr = document.createElement('tr');
      const place = document.createElement('th'), count = document.createElement('td');
      place.scope = 'row';
      place.textContent = name(code);
      count.textContent = format.format(n);
      tr.append(place,count);
      el('visit-list').append(tr);
    }
    el('locations').hidden = !total;
    el('visit-download').disabled = !total;
    el('visit-notice').textContent = total ? '' : t('No visits recorded yet.','暂时还没有访问记录。');
    if (location.origin === preview) {
      el('visit-notice').textContent = t('Preview visits only. Public visits are counted separately.','这里只显示预览访问，正式站独立计数。');
    }
    map(Object.fromEntries(rows));
  }
  function download(){
    const data = [['ISO','Country or region','Visits'],...rows.map(([code,n])=>[code,name(code),n])];
    const csv = data.map(row=>row.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n');
    const url = URL.createObjectURL(new Blob(['\uFEFF'+csv],{type:'text/csv;charset=utf-8'}));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'visits-'+new Date().toISOString().slice(0,10)+'.csv';
    link.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  function stamp(now){
    lastSeen=now;
    try {localStorage.setItem(storageKey,String(now))} catch {
      try {sessionStorage.setItem(storageKey,String(now))} catch {}
    }
  }
  async function update(readOnly=false){
    if(busy)return;
    const now = Date.now();
    let last = lastSeen;
    if(allowed && !optOut && !readOnly){
      try {last=Number(localStorage.getItem(storageKey))||last} catch {
        try {last=Number(sessionStorage.getItem(storageKey))||last} catch {}
      }
    }
    const record = allowed && !optOut && !readOnly && (!last || now<last || now-last>=idle);
    if(allowed && !optOut && !readOnly && !record)stamp(now);
    if(!record && !root)return;
    busy=true;
    if(root)el('visit-refresh').disabled=true;
    const controller=new AbortController();
    const timer=setTimeout(()=>controller.abort(),8500);
    try {
      const response=await fetch(api,{
        method:record?'POST':'GET',mode:'cors',credentials:'omit',cache:'no-store',
        referrerPolicy:'no-referrer',signal:controller.signal,keepalive:record
      });
      if(!response.ok)throw Error('stats');
      const data=await response.json();
      if(!data?.counts || typeof data.counts!=='object' || Array.isArray(data.counts))throw Error('stats');
      if(record)stamp(now);
      if(root)render(data.counts);
    }catch{
      if(root)el('visit-notice').textContent=t('Visit counts are unavailable. Try refreshing.','暂时无法读取统计，请稍后刷新。');
    }finally{
      clearTimeout(timer);
      busy=false;
      if(root)el('visit-refresh').disabled=false;
    }
  }
  if(root){
    map({});
    el('visit-download').addEventListener('click',download);
    el('visit-refresh').addEventListener('click',()=>update(true));
  }
  const start=()=>{
    if(allowed && !optOut && navigator.locks?.request){
      navigator.locks.request(storageKey,()=>update()).catch(()=>update());
    }else update();
  };
  if(document.prerendering)document.addEventListener('prerenderingchange',start,{once:true});
  else start();
})();
