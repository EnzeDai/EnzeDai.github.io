// Private local writer. No public endpoint and no network publishing.
import { createServer } from 'node:http';
import { spawn, execFileSync } from 'node:child_process';
import { dirname, join, sep, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readFileSync, writeFileSync, readdirSync, existsSync, realpathSync,
         statSync, mkdirSync, renameSync, unlinkSync } from 'node:fs';
import { randomUUID } from 'node:crypto';

const here=dirname(fileURLToPath(import.meta.url));
const output=realpathSync(here.endsWith(sep+'_source') ? dirname(here) : join(here,'dist'));
const profile=join(here,'content/profile.mjs');
const read=file=>readFileSync(file,'utf8');
const requireValue=(ok,msg)=>{ if(!ok) throw Error(msg) };
const rebuild=()=>execFileSync(process.execPath,[join(here,'build.mjs')],{stdio:'pipe',cwd:here});
const coverNames=()=>readdirSync(join(output,'assets/img')).filter(n=>/^[\w.-]+\.(webp|png|jpe?g|avif)$/i.test(n)&&!n.startsWith('monash-'));
const folder=kind=>join(here,'content',kind);
function inventory() {
  const entries=[];
  for (const kind of ['blog','thoughts']){
    if(!existsSync(folder(kind))) continue;
    for (const filename of readdirSync(folder(kind))){
      const match=filename.match(/^([a-z0-9-]+)\.(zh|en)\.md$/);
      if(!match) continue;
      const file=join(folder(kind),filename);
      const raw=read(file).replace(/\r\n/g,'\n').trim();
      const split=raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
      requireValue(split,'请检查 '+filename+' 的 Markdown 文件头。');
      const meta={};
      for(const row of split[1].split('\n')){
        const i=row.indexOf(':');
        if(i>0) meta[row.slice(0,i).trim()]=row.slice(i+1).trim();
      }
      entries.push({kind,slug:match[1],lang:match[2],meta,body:split[2].trim(),revision:statSync(file).mtimeMs});
    }
  }
  return {
    entries:entries.sort((a,b)=>b.meta.date.localeCompare(a.meta.date)),
    covers:coverNames(),
    showSamples:/showSamples:\s*true/.test(read(profile))
  };
}
function modify(file, text){
  const temp=file+'.'+randomUUID()+'.tmp';
  writeFileSync(temp,text,{flag:'wx'});
  renameSync(temp,file);
}
function commit(file, source){
  const before=existsSync(file)?read(file):null;
  modify(file,source);
  try{rebuild()}catch{
    if(before===null) unlinkSync(file);
    else modify(file,before);
    try{rebuild()}catch{}
    throw Error('重新生成页面失败，本次修改已撤回。请检查 Markdown 文件头和个人资料。');
  }
}
function save(data){
  const {kind,lang,slug,revision,meta,body}=data;
  requireValue(['blog','thoughts'].includes(kind)&&['en','zh'].includes(lang),'请选择栏目和语言。');
  requireValue(/^[a-z0-9][a-z0-9-]{0,99}$/.test(slug),'网址名只能包含小写字母、数字或连字符。');
  requireValue(typeof body==='string'&&body.trim(),'请填写正文。');
  requireValue(typeof meta?.title==='string'&&meta.title.trim(),'请填写标题。');
  requireValue(/^\d{4}-\d{2}-\d{2}$/.test(meta.date)&&!isNaN(Date.parse(meta.date))&&new Date(meta.date).toISOString().startsWith(meta.date),'请检查日期。');
  if(meta.cover) requireValue(coverNames().includes(meta.cover),'找不到封面，请重新选择。');
  const dir=folder(kind);
  mkdirSync(dir,{recursive:true});
  requireValue(realpathSync(dir)===dir,'写作目录不能是符号链接。');
  const file=join(dir,slug+'.'+lang+'.md');
  if(existsSync(file)){
    requireValue(revision!=null,'网址名已被使用。请换一个，或从已有文章中打开。');
    requireValue(revision===statSync(file).mtimeMs,'文件已在别处修改，请先保留你的文字，再重新打开。');
  }else requireValue(revision==null,'原文已移动，请重新打开。');
  const header=Object.entries(meta).filter(([,value])=>Boolean(value)).map(([key,value])=>{
    requireValue(/^[a-zA-Z0-9_-]+$/.test(key)&&typeof value==='string'&&!/[\r\n]/.test(value),'文件头的每个字段只能有一行。');
    return key+': '+value.trim();
  }).join('\n');
  commit(file,'---\n'+header+'\n---\n\n'+body.trim()+'\n');
  return inventory();
}
const prefix='/_write/';
let origin;
const server=createServer(async(req,res)=>{
  const send=(status,type,body)=>{
    res.writeHead(status,{'Content-Type':type,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY','Referrer-Policy':'no-referrer'});
    res.end(body);
  };
  const error=(status,msg)=>send(status,'text/plain; charset=utf-8',msg);
  const json=data=>send(200,'application/json; charset=utf-8',JSON.stringify(data));
  if('http://'+req.headers.host!==origin) return error(403,'仅限本机访问。');
  try{
    const path=decodeURIComponent(new URL(req.url,origin).pathname);
    if(req.method==='POST'){
      if(req.headers.origin!==origin || req.headers['content-type']!=='application/json'||req.headers['x-writer']!=='local') return error(403,'请求来源无效。');
      const parts=[];
      let len=0;
      for await(const part of req){
        len+=part.length;
        if(len>2*1024*1024)return error(413,'请将图片作为独立文件放到图片目录。');
        parts.push(part);
      }
      const data=JSON.parse(Buffer.concat(parts).toString());
      if(path===prefix+'save') return json(save(data));
      if(path===prefix+'samples' && typeof data.show==='boolean'){
        const original=read(profile);
        requireValue(/showSamples:\s*(?:true|false)/.test(original),'请检查 profile.mjs 中的 showSamples 设置。');
        commit(profile,original.replace(/showSamples:\s*(?:true|false)/,'showSamples: '+data.show));
        return json(inventory());
      }
      if(path===prefix+'build'){rebuild();return json(inventory())}
      return error(404,'未找到。');
    }
    if(req.method!=='GET'&&req.method!=='HEAD')return error(405,'不支持此操作。');
    if(path===prefix+'data')return json(inventory());
    if(path===prefix)return send(200,'text/html; charset=utf-8',read(join(here,'editor.html')));
    if(path===prefix+'marked.mjs')return send(200,'text/javascript',read(join(here,'lib/marked.mjs')));
    if(!/^\/(?:$|index\.html$|feed\.xml$|favicon\.ico$|(?:zh|blogs|research|about|thoughts|assets)\/)/.test(path))return error(404,'未找到。');
    const name=join(output,path.endsWith('/')?path+'index.html':path);
    if(!existsSync(name)||!realpathSync(name).startsWith(output+sep)||!statSync(name).isFile())return error(404,'未找到页面。');
    const type={'.html':'text/html; charset=utf-8','.svg':'image/svg+xml','.js':'text/javascript','.css':'text/css','.woff2':'font/woff2','.xml':'application/xml','.webp':'image/webp','.jpg':'image/jpeg','.jpeg':'image/jpeg','.png':'image/png','.ico':'image/x-icon','.pdf':'application/pdf'}[extname(name)]||'application/octet-stream';
    return send(200,type,readFileSync(name));
  }catch(err){return error(400,err.message)}
});
server.listen(Number(process.env.WRITER_PORT||0),'127.0.0.1',()=>{
  origin='http://127.0.0.1:'+server.address().port;
  const url=origin+prefix;
  console.log('\nEnze Dai · 本地写作台\n'+url+'\n保存后会在本机更新网站。按 Control+C 关闭服务。\n');
  if(process.argv.includes('--open') && process.platform==='darwin') spawn('/usr/bin/open',[url],{stdio:'ignore'}).on('error',()=>console.log('请在浏览器打开上面的链接。'));
});
