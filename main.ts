import {mkdirSync,readdirSync,readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
const IN=process.env.MAKEFUN_INPUT_DIR||'/input',OUT=process.env.MAKEFUN_OUTPUT_DIR||'/output';
function parse(t){const a=t.trim().split('\n'),[W,H]=a[0].split(' ').map(Number),c=s=>s.trim()==='0'?[]:s.trim().split(/\s+/).map(Number);return{W,H,rows:a.slice(1,1+H).map(c),cols:a.slice(1+H,1+H+W).map(c)};}
const FW=new Uint8Array(73*73),BW=new Uint8Array(73*74),EM=new Int32Array(73),FL=new Int32Array(73),BF=new Int8Array(72),OT=new Int8Array(72),CE=new Uint8Array(72),MK=new Int32Array(73);
let WORK=0,LIM=150000,PW=0,PH=0,RU=null,CU=null;
const TR=[];
function line(n,cl){
  const k=cl.length;EM[0]=0;FL[0]=0;
  for(let i=0;i<n;i++){EM[i+1]=EM[i]+(BF[i]===2?1:0);FL[i+1]=FL[i]+(BF[i]===1?1:0);}
  const s1=n+1,s2=n+2;
  for(let i=0;i<=n;i++)FW[i]=FL[i]===0?1:0;
  for(let j=1;j<=k;j++)FW[j*s1]=0;
  for(let i=0;i<=n;i++)BW[k*s2+i]=FL[n]-FL[i]===0?1:0;
  for(let j=0;j<k;j++)BW[j*s2+n]=0;
  for(let j=1;j<=k;j++){const len=cl[j-1],b=j*s1;
    for(let i=1;i<=n;i++){let ok=FW[b+i-1]===1&&BF[i-1]!==1;
      if(!ok){const s=i-len;if(s>=0&&EM[i]-EM[s]===0){if(j===1)ok=FW[s]===1;else ok=s>=1&&BF[s-1]!==1&&FW[(j-1)*s1+s-1]===1;}}
      FW[b+i]=ok?1:0;}}
  if(FW[k*s1+n]!==1)return 0;
  for(let j=k-1;j>=0;j--){const len=cl[j],b=j*s2;
    for(let i=n-1;i>=0;i--){let ok=BF[i]!==1&&BW[b+i+1]===1;
      if(!ok){const e=i+len;if(e<=n&&EM[e]-EM[i]===0){if(j===k-1)ok=BW[k*s2+e]===1;else ok=e<n&&BF[e]!==1&&BW[(j+1)*s2+e+1]===1;}}
      BW[b+i]=ok?1:0;}}
  for(let c=0;c<n;c++){CE[c]=0;if(BF[c]===1)continue;for(let j=0;j<=k;j++)if(FW[j*s1+c]===1&&BW[j*s2+c+1]===1){CE[c]=1;break;}}
  for(let i=0;i<=n;i++)MK[i]=0;
  for(let j=0;j<k;j++){const len=cl[j];
    for(let s=0;s+len<=n;s++){if(EM[s+len]-EM[s]!==0)continue;
      const lf=j===0?FW[s]===1:(s>=1&&BF[s-1]!==1&&FW[j*s1+s-1]===1);if(!lf)continue;
      const e=s+len,rt=j===k-1?BW[k*s2+e]===1:(e<n&&BF[e]!==1&&BW[(j+1)*s2+e+1]===1);if(!rt)continue;
      MK[s]++;MK[e]--;}}
  let run=0;
  for(let c=0;c<n;c++){run+=MK[c];const f=run>0,e=CE[c]===1;if(!f&&!e)return 0;OT[c]=f&&e?0:f?1:2;}
  return 1;
}
function setC(g,tr,track,i,v){const o=g[i];if(o===v)return;tr.push(i,o);g[i]=v;if(track&&o===0){RU[(i/PW)|0]--;CU[i%PW]--;}}
function undoTo(g,tr,track,m){while(tr.length>m){const o=tr.pop(),i=tr.pop();if(track&&o===0){RU[(i/PW)|0]++;CU[i%PW]++;}g[i]=o;}}
function clueOk(g,st,step,n,cl){let j=0,run=0;for(let i=0;i<n;i++){const v=g[st+i*step];if(v===1)run++;else if(run>0){if(j>=cl.length||cl[j]!==run)return false;j++;run=0;}}if(run>0){if(j>=cl.length||cl[j]!==run)return false;j++;}return j===cl.length;}
function verify(W,H,rows,cols,g){for(let y=0;y<H;y++)if(!clueOk(g,y*W,1,W,rows[y]))return false;for(let x=0;x<W;x++)if(!clueOk(g,x,W,H,cols[x]))return false;return true;}
function prop(g,W,H,rows,cols,tr,track,sr,sc){
  const dr=new Uint8Array(H),dc=new Uint8Array(W);
  if(sr==null){dr.fill(1);dc.fill(1);}else{dr[sr]=1;dc[sc]=1;}
  for(let more=true;more;){
    more=false;
    for(let y=0;y<H;y++){if(!dr[y])continue;dr[y]=0;
      let un=0;for(let x=0;x<W;x++){BF[x]=g[y*W+x];if(!BF[x])un++;}
      if(!un)continue;
      if(++WORK>LIM)return 'abort';
      if(!line(W,rows[y]))return 'contradiction';
      for(let x=0;x<W;x++)if(OT[x]&&OT[x]!==BF[x]){setC(g,tr,track,y*W+x,OT[x]);dc[x]=1;more=true;}
    }
    for(let x=0;x<W;x++){if(!dc[x])continue;dc[x]=0;
      let un=0;for(let y=0;y<H;y++){BF[y]=g[y*W+x];if(!BF[y])un++;}
      if(!un)continue;
      if(++WORK>LIM)return 'abort';
      if(!line(H,cols[x]))return 'contradiction';
      for(let y=0;y<H;y++)if(OT[y]&&OT[y]!==BF[y]){setC(g,tr,track,y*W+x,OT[y]);dr[y]=1;more=true;}
    }
  }
  for(let i=0;i<W*H;i++)if(!g[i])return 'stuck';
  return verify(W,H,rows,cols,g)?'solved':'contradiction';
}
function branch(g,W,H){
  let bi=-1,bn=1e9,bj=-1;
  for(let y=0;y<H;y++)if(RU[y]>0&&RU[y]<bn){bn=RU[y];bi=y;}
  for(let x=0;x<W;x++)if(CU[x]>0&&CU[x]<bn){bn=CU[x];bj=x;}
  if(bi<0&&bj<0)return -1;
  if(bj>=0&&(bi<0||CU[bj]<=RU[bi])){for(let y=0;y<H;y++)if(!g[y*W+bj])return y*W+bj;}
  for(let x=0;x<W;x++)if(!g[bi*W+x])return bi*W+x;
  return -1;
}
function recount(g,W,H){for(let y=0;y<H;y++){let n=0;for(let x=0;x<W;x++)if(!g[y*W+x])n++;RU[y]=n;}for(let x=0;x<W;x++){let n=0;for(let y=0;y<H;y++)if(!g[y*W+x])n++;CU[x]=n;}}
function trial(g,W,H,rows,cols,cell,v){
  const g2=g.slice();g2[cell]=v;
  const r=prop(g2,W,H,rows,cols,[],false,(cell/W)|0,cell%W);
  return{st:r,g:g2};
}
function probe(g,W,H,rows,cols){
  for(let moved=true;moved;){
    moved=false;
    for(let cell=0;cell<W*H;cell++){
      if(g[cell]!==0)continue;
      const a=trial(g,W,H,rows,cols,cell,1);
      if(a.st==='solved'){g.set(a.g);return 'solved';}
      const b=trial(g,W,H,rows,cols,cell,2);
      if(b.st==='solved'){g.set(b.g);return 'solved';}
      if(a.st==='contradiction'&&b.st==='contradiction')return 'contradiction';
      if(a.st==='abort'||b.st==='abort')return 'abort';
      if(a.st==='contradiction'){g.set(b.g);moved=true;continue;}
      if(b.st==='contradiction'){g.set(a.g);moved=true;continue;}
      let ch=false;
      for(let i=0;i<W*H;i++)if(!g[i]&&a.g[i]&&a.g[i]===b.g[i]){g[i]=a.g[i];ch=true;}
      if(ch){moved=true;const r=prop(g,W,H,rows,cols,[],false);if(r!=='stuck')return r;}
      if(WORK>LIM)return 'abort';
    }
  }
  return 'stuck';
}
function dfs(g,W,H,rows,cols){
  let r=prop(g,W,H,rows,cols,TR,true);
  if(r==='solved')return 1;if(r!=='stuck')return r==='abort'?-1:0;
  const st=[{c:branch(g,W,H),n:0,m:TR.length}];
  while(st.length){
    const f=st[st.length-1];
    if(f.n>=2){undoTo(g,TR,true,f.m);st.pop();continue;}
    const v=f.n===0?1:2;f.n++;
    undoTo(g,TR,true,f.m);
    setC(g,TR,true,f.c,v);
    const rr=prop(g,W,H,rows,cols,TR,true,(f.c/W)|0,f.c%W);
    if(rr==='solved')return 1;
    if(rr==='abort')return -1;
    if(rr==='contradiction')continue;
    const c2=branch(g,W,H);
    if(c2<0)return 1;
    st.push({c:c2,n:0,m:TR.length});
  }
  return 0;
}
function solve(p){
  const W=p.W,H=p.H,g=new Int8Array(W*H);
  PW=W;PH=H;RU=new Int32Array(H).fill(W);CU=new Int32Array(W).fill(H);TR.length=0;WORK=0;
  let r=prop(g,W,H,p.rows,p.cols,TR,true);
  if(r==='solved')return g;
  if(r==='stuck'){
    r=probe(g,W,H,p.rows,p.cols);
    recount(g,W,H);
    if(r==='solved')return g;
    if(r==='stuck')dfs(g,W,H,p.rows,p.cols);
  }
  return g;
}
function main(){
  const ids=readdirSync(IN).filter(d=>/^i\d+$/.test(d)).sort();
  let tot=0;
  for(const id of ids){
    const p=parse(readFileSync(join(IN,id,'puzzle.txt'),'utf8'));
    const g=solve(p);
    const ok=verify(p.W,p.H,p.rows,p.cols,g);
    if(ok)tot++;
    const d=join(OUT,id);mkdirSync(d,{recursive:true});
    const L=[];for(let y=0;y<p.H;y++){let s='';for(let x=0;x<p.W;x++)s+=g[y*p.W+x]===1?'#':'.';L.push(s);}
    writeFileSync(join(d,'solution.txt'),L.join('\n')+'\n');
    console.log(id,ok?'SOLVED':'partial','work',WORK);
  }
  console.log('score',tot*100000);
}
main();
