// Chosen verses of a scene in one picture, fast: the way to judge a scene while painting it.
//   node tools/peek.js SCENE OUT.png 3:1,3:2@6,3:9 [columns]     @6: how many seconds into the verse (default 4). 2 columns to judge, 3 or 4 to survey
const { loadScenes, loadOutline } = require('./load');const { spawnSync } = require('child_process');
const [id,out,list,c]=process.argv.slice(2);const B=loadOutline(),D=loadScenes();
const seg=B.books.flatMap(b=>B.segments(b.code)).find(s=>s.scene===id),refs=B.refs(seg),def=D.scenes.find(d=>d.id===id);
const cols=Number(c||3),want=list.split(',').map(q=>{const [r,s]=q.split('@');return [r,Number(s||4)]}),rows=Math.ceil(want.length/cols),W=480,H=270,sh=Buffer.alloc(W*cols*H*rows*4);
const st=new D.Stage(),px=new Uint8ClampedArray(W*H*4);
want.forEach(([r,secs],q)=>{const i=refs.indexOf(r),T=q*1000+10;st.show(def,refs,Math.max(0,i-1),T-9);st.render(T-9,px);for(let d=0;d<6;d+=1)st.render(T-9+d,px);st.show(def,refs,i,T);for(let d=0.05;d<=secs;d+=0.1)st.render(T+d,px);
for(let y=0;y<H;y++)Buffer.from(px.buffer,y*W*4,W*4).copy(sh,((Math.floor(q/cols)*H+y)*W*cols+(q%cols)*W)*4);});
const r=spawnSync('ffmpeg',['-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgba','-s',`${W*cols}x${H*rows}`,'-i','-','-frames:v','1',out],{input:sh});if(r.status)throw Error(r.stderr);
