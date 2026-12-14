import {writeFile, mkdir} from 'node:fs/promises';
const id = '1412200711868911718';
const esc = v => String(v ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
const cut = (s,n=48)=>Array.from(String(s??'')).slice(0,n).join('');
async function img(url) {
  try { const r=await fetch(url,{signal:AbortSignal.timeout(8000)}); const t=r.headers.get('content-type'); if(!r.ok||!['image/png','image/jpeg','image/webp','image/gif'].includes(t)) return ''; const b=Buffer.from(await r.arrayBuffer()); return b.length<2000000?`data:${t};base64,${b.toString('base64')}`:''; } catch { return ''; }
}
let d=null;
try { const r=await fetch(`https://api.lanyard.rest/v1/users/${id}`,{signal:AbortSignal.timeout(10000)}); const j=await r.json(); if(r.ok&&j.success)d=j.data; } catch {}
const u=d?.discord_user; const s=d?.listening_to_spotify?d.spotify:null;
const status=d?.discord_status??'unavailable';
const color=({online:'#23a55a',idle:'#f0b232',dnd:'#f23f43',offline:'#80848e'})[status]??'#80848e';
const avatar=u?.avatar?await img(`https://cdn.discordapp.com/avatars/${id}/${u.avatar}.png?size=128`):'';
const album=s?.album_art_url?await img(s.album_art_url):'';
const act=d?.activities?.find(a=>a.type!==4&&a.type!==2);
const text=(x,y,v,size=16,fill='#e6edf3')=>`<text x="${x}" y="${y}" font-size="${size}" fill="${fill}">${esc(v)}</text>`;
const picture=(x,y,w,data)=>data?`<image x="${x}" y="${y}" width="${w}" height="${w}" href="${data}"/>`:'';
const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="720" height="280" viewBox="0 0 720 280" role="img"><title>Discord and Spotify presence snapshot</title><defs><linearGradient id="bg"><stop stop-color="#16152b"/><stop offset="1" stop-color="#0d1117"/></linearGradient></defs><rect x="1" y="1" width="718" height="278" rx="20" fill="url(#bg)" stroke="#40366d"/><g font-family="Verdana, sans-serif">${text(24,30,'NOA / DIGITAL PRESENCE',13,'#a78bfa')}<rect x="24" y="49" width="64" height="64" rx="12" fill="#312e81"/>${picture(24,49,64,avatar)}<circle cx="83" cy="109" r="8" fill="${color}" stroke="#16152b" stroke-width="3"/>${text(105,70,cut(u?.global_name||u?.username||'Noa'),22)}${text(105,93,status.toUpperCase(),12,color)}${text(105,113,cut(act?.name|| (d?'Discord activity':'Presence not available')),13,'#a1a1aa')}<path d="M24 132H696" stroke="#40366d"/>${text(24,157,'SPOTIFY / NOW PLAYING',13,'#1ed760')}<rect x="24" y="173" width="68" height="68" rx="8" fill="#17382b"/>${picture(24,173,68,album)}${text(108,194,cut(s?.song||(d?'Nothing playing':'Awaiting presence')),19)}${text(108,218,cut(s?.artist||'Spotify via Discord'),14,'#a1a1aa')}${text(108,239,cut(s?.album||''),12,'#a1a1aa')}${text(24,264,d?'Snapshot: '+new Date().toISOString().slice(0,16).replace('T',' ')+' UTC':'Join Lanyard and enable Discord activity sharing',10,'#a1a1aa')}</g></svg>`;
await mkdir('assets',{recursive:true}); await writeFile('assets/presence.svg',svg);
