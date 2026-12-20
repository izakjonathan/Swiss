import { spawn } from 'node:child_process';
const server=spawn('node',['node_modules/next/dist/bin/next','start','--hostname','127.0.0.1'],{stdio:['ignore','pipe','pipe']});
server.stderr.on('data',d=>process.stderr.write(d));server.stdout.on('data',d=>process.stdout.write(d));
try {
 for(let i=0;i<60;i++){try{const r=await fetch('http://127.0.0.1:3000');if(r.ok)break;}catch{}await new Promise(r=>setTimeout(r,500));}
 const check=spawn('node',['scripts/verify.mjs'],{stdio:'inherit',env:{...process.env,CHROMIUM_PATH:process.env.CHROMIUM_PATH||''}});
 process.exitCode=await new Promise(resolve=>check.on('exit',resolve));
} finally {server.kill('SIGTERM');}
