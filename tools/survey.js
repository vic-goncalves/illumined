// Evenly spaced verses of several scenes in one picture, four across: a look over finished work before it goes out.
//   node tools/survey.js OUT.png 8 SCENE [SCENE...]
const { loadOutline } = require('./load');const { spawnSync } = require('child_process');
const [out,n,...ids]=process.argv.slice(2);const B=loadOutline(),parts=[];
for(const id of ids){const seg=B.books.flatMap(b=>B.segments(b.code)).find(s=>s.scene===id),r=B.refs(seg),k=Math.min(+n,r.length),pick=Array.from({length:k},(_,i)=>r[Math.floor((i+0.5)*r.length/k)]+'@5');const f=`${out}.${id}.png`;const q=spawnSync('node',[__dirname + '/peek.js',id,f,pick.join(','),'4']);if(q.status)console.log(id,q.stderr.toString());else parts.push(f);console.log(id,pick.join(' '))}
const q=spawnSync('ffmpeg',['-y','-loglevel','error',...parts.flatMap(f=>['-i',f]),'-filter_complex',parts.length>1?`vstack=inputs=${parts.length}`:'null',out]);if(q.status)console.log(q.stderr.toString());
