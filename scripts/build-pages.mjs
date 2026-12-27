import fs from 'node:fs';
import path from 'node:path';
const output='docs';
fs.mkdirSync(output,{recursive:true});
const html=fs.readFileSync('src/index.html','utf8').replace('href="/style.css"','href="./style.css"').replace('src="/app.js"','src="./app.js"');
fs.writeFileSync(path.join(output,'index.html'),html);
fs.copyFileSync('src/style.css',path.join(output,'style.css'));
let js=fs.readFileSync('src/app.js','utf8');
const start=js.indexOf('function save(){');
const end=js.indexOf('function mutate(){',start);
if(start===-1||end===-1)throw Error('Cannot locate storage adapter');
js=js.slice(0,start)+`
const LOCAL_KEY='nick-toeic-900-v1';
function save(){
 if(!loaded)return;
 try{localStorage.setItem(LOCAL_KEY,JSON.stringify(state));syncStatus='Saved on device';syncError=false;}
 catch(e){syncStatus='Not saved';syncError=true;toast('Device storage is unavailable. Export a JSON backup from Settings.');}
 updateSync();
}
`+js.slice(end);
const boot=js.indexOf('async function boot(){');
if(boot===-1)throw Error('Cannot locate boot');
js=js.slice(0,boot)+`
async function boot(){
 $('#app').innerHTML='<div class="loading">Loading your study workspace…</div>';
 try{
  const stored=localStorage.getItem(LOCAL_KEY);
  state=stored?JSON.parse(stored):init();
  if(!Array.isArray(state.sessions))state.sessions=[];
  if(!stored)seed();
  loaded=true;syncStatus='Saved on device';syncError=false;
  render();if(!stored)save();
 }catch(e){
  state=init();seed();loaded=false;syncError=true;syncStatus='Storage unavailable';render();
  toast('Local storage could not be loaded; export your work before closing this page.');
 }
}
boot();
`;
js=js.replace('Cloud synchronization','Device-local storage').replace(' · linked to your signed-in account',' · stored in this browser only').replace('Private cloud workspace','Browser-local workspace').replace('Private workspace','Personal workspace').replace('Retry save','Save now').replace("syncStatus='Connecting…'","syncStatus='Loading…'");
fs.writeFileSync(path.join(output,'app.js'),js);
fs.writeFileSync(path.join(output,'.nojekyll'),'');
console.log('GitHub Pages version generated in docs/. Local storage only.');
