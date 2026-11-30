import fs from 'node:fs/promises';
import path from 'node:path';
const root=process.cwd();
await fs.mkdir(path.join(root,'dist'),{recursive:true});
for(const item of ['index.html','css','js','models','vendor']) await fs.cp(path.join(root,item),path.join(root,'dist',item),{recursive:true});
try {await fs.cp(path.join(root,'assets','matheus'),path.join(root,'dist','assets','matheus'),{recursive:true});} catch(error){if(error.code!=='ENOENT')throw error;}
console.log('Build estático concluído em dist/.');
