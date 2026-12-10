'use strict';

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { randomBytes } = require('node:crypto');
const {handleGame}=require('./game-service.cjs');

const dataDir = process.env.GEM_GROUP_DATA || path.join(__dirname, '.group-data');
const mime = {'.html':'text/html','.js':'text/javascript','.css':'text/css','.jpg':'image/jpeg','.png':'image/png',
  '.webp':'image/webp','.svg':'image/svg+xml','.mp4':'video/mp4','.vtt':'text/vtt','.json':'application/json',
  '.webmanifest':'application/manifest+json'};
const subjects = new Set(['History','Icons','Craft','Discovery','Beliefs','Boats']);
const stops = new Set(['atrium','stair','daily','craft','royal','plaza','hall','stories','children','boatFirst','tutLifestyle','merenptah']);
const token = () => randomBytes(12).toString('hex');

function json(res, status, body) {
  res.writeHead(status, {'Content-Type':'application/json','Cache-Control':'no-store'});
  res.end(JSON.stringify(body));
}

async function handleGroup(req,res,pathname) {
  if (req.method==='POST' && pathname==='/api/groups') {
    const code=token();
    const secret=token()+token();
    fs.mkdirSync(dataDir,{recursive:true});
    fs.writeFileSync(path.join(dataDir,code+'.json'),JSON.stringify({token:secret,members:[]}),{flag:'wx'});
    return json(res,201,{code,token:secret});
  }
  const match=pathname.match(/^\/api\/groups\/([a-f0-9]{24})(\/members)?$/);
  if (!match) return json(res,404,{error:'Unknown group'});
  const file=path.join(dataDir,match[1]+'.json');
  if (!fs.existsSync(file)) return json(res,404,{error:'Unknown group'});
  const read=()=>JSON.parse(fs.readFileSync(file,'utf8'));
  if (req.method==='GET'&&!match[2]) {
    const group=read();
    return req.headers.authorization==='Bearer '+group.token
      ? json(res,200,{members:group.members}) : json(res,403,{error:'Host access required'});
  }
  if (req.method!=='PUT'||!match[2]) return json(res,405,{error:'Method not allowed'});
  let raw='';
  for await (const chunk of req) {
    raw+=chunk;
    if (raw.length>4096) return json(res,413,{error:'Response too large'});
  }
  let response;
  try { response=JSON.parse(raw); } catch { return json(res,400,{error:'Invalid response'}); }
  if (!/^[a-f0-9]{24}$/.test(response?.id??'')||typeof response.name!=='string'||!response.name.trim()) {
    return json(res,400,{error:'Invalid guest'});
  }
  const selections=(values,allowed)=>Array.isArray(values)?[...new Set(values.filter(value=>allowed.has(value)))]:[];
  const member={id:response.id,name:response.name.trim().slice(0,28),subjects:selections(response.subjects,subjects),
    must:selections(response.must,stops),stepFree:response.stepFree===true,short:response.short===true,break:response.break===true};
  const group=read();
  const index=group.members.findIndex(item=>item.id===member.id);
  if (index<0&&group.members.length>=30) return json(res,409,{error:'Group is full'});
  if (index<0) group.members.push(member);
  else group.members[index]=member;
  fs.writeFileSync(file+'.tmp',JSON.stringify(group));
  fs.renameSync(file+'.tmp',file);
  json(res,200,{ok:true});
}

function serveFile(req,res,pathname) {
  if (!['GET','HEAD'].includes(req.method)) return res.writeHead(405).end();
  if (pathname==='/mvp') return res.writeHead(308,{Location:req.url.replace('/mvp','/mvp/')}).end();
  const name=pathname==='/'?'/index.html':pathname.endsWith('/')?pathname+'index.html':pathname;
  if (!/^\/(?:index\.html|GEM8\.html|(?:mvp|media)\/[a-z\d_.-]+|mvp\/media\/[a-z\d_.-]+)$/i.test(name)) return res.writeHead(404).end();
  const file=path.join(__dirname,name.slice(1));
  const stats=fs.statSync(file,{throwIfNoEntry:false});
  if (!stats?.isFile()) return res.writeHead(404).end();
  const headers={'Content-Type':mime[path.extname(file)]||'application/octet-stream','Accept-Ranges':'bytes'};
  let start=0,end=stats.size-1,status=200;
  if (req.headers.range) {
    const match=req.headers.range.match(/^bytes=(\d*)-(\d*)$/);
    if (!match||(!match[1]&&!match[2])) return res.writeHead(416,{'Content-Range':'bytes */'+stats.size}).end();
    start=match[1]?Number(match[1]):Math.max(0,stats.size-Number(match[2]));
    end=match[1]&&match[2]?Math.min(end,Number(match[2])):end;
    if (start>end) return res.writeHead(416,{'Content-Range':'bytes */'+stats.size}).end();
    status=206;
    headers['Content-Range']='bytes '+start+'-'+end+'/'+stats.size;
  }
  res.writeHead(status,{...headers,'Content-Length':end-start+1});
  if (req.method==='HEAD') return res.end();
  const stream=fs.createReadStream(file,{start,end});
  stream.on('error',()=>res.destroy());
  res.on('close',()=>stream.destroy());
  stream.pipe(res);
}

const port=Number(process.env.PORT||8000);
const host=process.env.GEM_HOST||'127.0.0.1';
http.createServer(async (req,res)=>{
  try {
    const {pathname}=new URL(req.url,'http://localhost');
    if (pathname.startsWith('/api/')) {
      // JSON browser requests are same-origin. Reject cross-origin writes.
      if (req.headers.origin&&new URL(req.headers.origin).host!==req.headers.host) return json(res,403,{error:'Origin mismatch'});
      if (['POST','PUT'].includes(req.method)&&req.headers['content-type']!=='application/json') return json(res,415,{error:'Expected JSON'});
      if (pathname==='/api/games'||pathname.startsWith('/api/games/')) await handleGame(req,res,pathname,dataDir,stops,json);
      else await handleGroup(req,res,pathname);
    } else serveFile(req,res,pathname);
  } catch (error) {
    console.error(error.message);
    if (!res.headersSent) json(res,500,{error:'Request failed'});
    else res.destroy();
  }
}).listen(port,host,()=>console.log('HORUS running at http://'+host+':'+port));
