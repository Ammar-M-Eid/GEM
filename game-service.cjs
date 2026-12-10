'use strict';

const fs=require('node:fs');
const path=require('node:path');
const {randomBytes,createHash}=require('node:crypto');
const allowedGames=new Set(['scarab','horus','guardian','caves']);
const caveStops=new Set(['tutDiscovery','tutIdentity','tutFuneral']);
const publicId=key=>createHash('sha256').update(key).digest('hex').slice(0,24);
const roomCode=()=>randomBytes(4).toString('hex').toUpperCase();
function playerData(payload) {
  const name=typeof payload?.name==='string'?payload.name.trim().slice(0,24):'';
  if (!name||!/^[a-f0-9]{24}$/.test(payload.playerId??'')) return null;
  return {id:publicId(payload.playerId),name,completed:[]};
}
function publicRoom(room) {
  return {code:room.code,game:room.game,ids:room.ids,players:room.players.map(player=>({
    id:player.id,name:player.name,completed:player.completed.length
  }))};
}
async function gameBody(req) {
  let raw='';
  for await(const chunk of req) {
    raw+=chunk;
    if (raw.length>4096) return null;
  }
  try { return JSON.parse(raw); } catch { return null; }
}
async function handleGame(req,res,pathname,dataDir,stops,json) {
  const roomPattern=/^\/api\/games\/([A-F0-9]{8})$/;
  const match=pathname.match(roomPattern);
  if (pathname==='/api/games') {
    if (req.method==='GET') {
      const files=fs.existsSync(dataDir)?fs.readdirSync(dataDir):[];
      const rooms=files.filter(name=>/^game-[A-F0-9]{8}\.json$/.test(name))
        .map(name=>JSON.parse(fs.readFileSync(path.join(dataDir,name),'utf8')))
        .filter(room=>room.community&&Date.now()-room.updatedAt<4*60*60*1000&&room.players.length<30)
        .sort((a,b)=>b.updatedAt-a.updatedAt).slice(0,15)
        .map(room=>({code:room.code,game:room.game,players:room.players.length}));
      return json(res,200,rooms);
    }
    if (req.method!=='POST') return json(res,405,{error:'Method not allowed'});
    const body=await gameBody(req);
    const player=playerData(body);
    const allowedStops=body?.game==='caves'?caveStops:stops;
    const ids=Array.isArray(body?.ids)?[...new Set(body.ids.filter(id=>allowedStops.has(id)))]:[];
    if (!player||!allowedGames.has(body?.game)||!ids.length||ids.length>4||(body.game==='caves'&&ids.length!==caveStops.size)) return json(res,400,{error:'Invalid game'});
    const room={code:roomCode(),game:body.game,ids,community:body.community===true,players:[player],updatedAt:Date.now()};
    fs.mkdirSync(dataDir,{recursive:true});
    fs.writeFileSync(path.join(dataDir,'game-'+room.code+'.json'),JSON.stringify(room),{flag:'wx'});
    return json(res,201,{...publicRoom(room),self:player.id});
  }
  if (!match) return json(res,404,{error:'Unknown room'});
  if (!['GET','PUT'].includes(req.method)) return json(res,405,{error:'Method not allowed'});
  const body=req.method==='PUT'?await gameBody(req):null;
  const file=path.join(dataDir,'game-'+match[1]+'.json');
  if (!fs.existsSync(file)) return json(res,404,{error:'Unknown room'});
  const room=JSON.parse(fs.readFileSync(file,'utf8'));
  if (req.method==='GET') return json(res,200,publicRoom(room));
  const player=playerData(body);
  if (!player) return json(res,400,{error:'Invalid player'});
  const existing=room.players.find(item=>item.id===player.id);
  if (existing) {
    const completed=Array.isArray(body.completed)?body.completed.filter(id=>room.ids.includes(id)):[];
    existing.completed=[...new Set([...existing.completed,...completed])];
  } else {
    if (room.players.length>=30) return json(res,409,{error:'Session is full'});
    room.players.push(player);
  }
  room.updatedAt=Date.now();
  fs.writeFileSync(file+'.tmp',JSON.stringify(room));
  fs.renameSync(file+'.tmp',file);
  return json(res,200,{...publicRoom(room),self:player.id});
}
module.exports={handleGame};
