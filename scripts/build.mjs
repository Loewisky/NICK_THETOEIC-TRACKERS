import fs from 'node:fs';
fs.rmSync('dist',{recursive:true,force:true});
fs.mkdirSync('dist/server',{recursive:true});
fs.mkdirSync('dist/.openai',{recursive:true});
fs.copyFileSync('.openai/hosting.json','dist/.openai/hosting.json');
fs.cpSync('drizzle','dist/drizzle',{recursive:true});
const html=fs.readFileSync('src/index.html','utf8'),css=fs.readFileSync('src/style.css','utf8'),js=fs.readFileSync('src/app.js','utf8');
fs.writeFileSync('dist/server/index.js', 'const HTML='+JSON.stringify(html)+';\nconst CSS='+JSON.stringify(css)+';\nconst JS='+JSON.stringify(js)+';\n'+fs.readFileSync('src/worker.js','utf8'));
