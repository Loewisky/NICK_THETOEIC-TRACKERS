const headers={'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'same-origin'};
function response(data,status=200){return Response.json(data,{status,headers})}
export default {async fetch(request,env){
 const url=new URL(request.url);
 if(url.pathname==='/')return new Response(HTML,{headers:{...headers,'Content-Type':'text/html; charset=utf-8'}});
 if(url.pathname==='/style.css')return new Response(CSS,{headers:{...headers,'Content-Type':'text/css; charset=utf-8'}});
 if(url.pathname==='/app.js')return new Response(JS,{headers:{...headers,'Content-Type':'application/javascript; charset=utf-8'}});
 if(url.pathname!=='/api/state')return new Response('Not found',{status:404});
 const user=request.headers.get('oai-authenticated-user-id');
 if(!user)return response({error:'Sign in to save your study data.'},401);
 if(!env.DB)return response({error:'Cloud database unavailable'},503);
 try{
 if(request.method==='GET'){
  const row=await env.DB.prepare('SELECT state,revision FROM study_state WHERE user_id=?').bind(user).first();
  return response(row?{state:JSON.parse(row.state),revision:row.revision}:{state:null,revision:0});
 }
 if(request.method!=='PUT')return response({error:'Method not allowed'},405);
 if(request.headers.get('Origin')!==url.origin)return response({error:'Invalid origin'},403);
 const raw=await request.text(); if(raw.length>1000000)return response({error:'Data too large'},413);
 const {state,revision}=JSON.parse(raw);
 if(!state||typeof state!=='object'||!Number.isInteger(revision)||!state.profile||!Array.isArray(state.tasks)||!Array.isArray(state.tests)||!Array.isArray(state.mistakes)||!Array.isArray(state.vocab))return response({error:'Invalid study data'},400);
 const serialized=JSON.stringify(state);
 let result;
 if(revision===0)result=await env.DB.prepare('INSERT OR IGNORE INTO study_state(user_id,state,revision,updated_at) VALUES(?,?,1,?)').bind(user,serialized,new Date().toISOString()).run();
 else result=await env.DB.prepare('UPDATE study_state SET state=?,revision=revision+1,updated_at=? WHERE user_id=? AND revision=?').bind(serialized,new Date().toISOString(),user,revision).run();
 if(result.meta.changes!==1)return response({error:'Another device has saved a newer version. Reload before continuing.'},409);
 return response({revision:revision+1});
 }catch(e){return response({error:'Unable to synchronize. Please retry.'},500)}
}};
