/* Kotsky's torso-local rank ruff, as renderer-ready instanced voxel rows.
   Rank I uses the existing grounded shoulder shape. Rank II and III are
   independent natural fur overlays; never stack II under III. */
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const hash=(x,y,z)=>{let n=Math.imul(x+641,73856093)^Math.imul(y+1023,19349663)^Math.imul(z+867,83492791);n^=n>>>13;return (n>>>0)%255/255;};
const sq=x=>x*x;
const configs={
 2:{step:.068,half:.476,cap:.654,zc:-.185,zr:.389,center:.474,rise:.035,height:.136,zback:-.608,
    lobeX:.321,lobeY:.419,lobeZ:.005,lobeW:.193,lobeH:.104,lobeD:.260,
    root:'#3e393e',core:'#584443',outer:'#654d47',glint:'#73584f',fold:'#494047'},
 3:{step:.065,half:.432,cap:.892,zc:-.262,zr:.417,center:.552,rise:.113,height:.195,zback:-.677,
    lobeX:.291,lobeY:.454,lobeZ:-.025,lobeW:.174,lobeH:.131,lobeD:.257,
    root:'#3c3b46',core:'#605c6b',outer:'#7b7687',glint:'#938ca0',fold:'#504e5e'}
};
const cached=new Map();
const neighbors=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
function falloff(v){return Math.exp(-(v*v));}
function mass(v,x,y,z){
 // Hair roots stay along the neck/shoulder slope, then lean back. The tall
 // form gains height close to the spine, not extra horizontal shoulder pads.
 const along=clamp((-z-.02)/.51,0,1),lean=.026*Math.sin(z*6.2),X=x-lean,ax=Math.abs(X);
 const narrowing=1-.18*along,top=v.center+v.rise*falloff((z+.29)/.276)-.047*Math.pow(ax/v.half,1.9);
 const lifted=top+.016*Math.sin(ax*32+z*13)+.009*Math.sin(X*53-z*22);
 const below=y<lifted?1.32:1;
 const spine=sq(X/(v.half*narrowing))+sq((y-lifted)/(v.height*below))+sq((z-v.zc)/v.zr);
 const shoulderY=v.lobeY+.062*falloff((z+.13)/.24)-.055*Math.pow(ax/v.half,1.55);
 const side=sq((ax-v.lobeX)/v.lobeW)+sq((y-shoulderY)/v.lobeH)+sq((z-v.lobeZ)/v.lobeD);
 // One slim fang of fur curls forward on each side under the cheek. Its roots
 // overlap the same lobe, the tips end low on the neck and remain shy of the cheek width.
 const reach=clamp((z+.07)/.58,0,1),tall=v.cap>.70;
 const tipX=(tall?.408:.443)-.074*reach,tipY=(tall?.506:.461)-(.112+(tall?.032:0))*reach,soft=1-.30*reach;
 const neckTurn=sq((ax-tipX)/(.124*soft))+sq((y-tipY)/(.108*soft))+sq((z-.166)/.323);
 // Angle contouring is fractional and shallow: it reads as layers of swept
 // fur under light, never isolated chips sticking out of the side.
 const vents=.052*Math.sin(28*X+9*z)*Math.sin(17*y-10*z);
 return Math.min(spine,side,neckTurn)+vents<1.005&&y>=.288&&y<=v.cap&&z>=v.zback;
}
function tint(v,x,y,z,r){
 const aft=-z,ax=Math.abs(x),shell=clamp((y-v.center+.041)/(.16+(v.cap-.654)*.21),0,1);
 const ribbon=Math.sin(ax*28.5+aft*14.3)+.36*Math.sin(21*y+aft*35.4+ax*2.7);
 // The shadow root matches the charcoal tabby. Longer, duskier streaks
 // follow the back, and the sun catches only a few thin exterior scales.
 if(z>.222&&ax>.273&&y>.328&&ribbon>-.86)return r>.62?v.outer:v.core;
 if(y<.356||z>.102&&y<.404)return v.root;
 if(v.cap>.8&&y>.626){
  const silverRun=Math.sin(ax*25+aft*13.9)+.24*Math.sin(y*18+aft*29);
  return y>.764&&silverRun>-.43&&r>.41?v.glint:silverRun<-.59&&y<.744?v.core:v.outer;
 }
 if(ribbon<-.54&&shell<.83)return v.fold;
 if(shell>.47&&r>.82&&ribbon>.14)return v.glint;
 if(shell>.36&&ribbon>.03)return v.outer;
 return v.core;
}
export function rankFurRows(rank){
 const p=Number(rank)>=3?3:Number(rank)>=2?2:1;
 if(p===1)return [];
 if(cached.has(p))return cached.get(p);
 const v=configs[p],s=v.step,cells=new Set(),offset=p===3?.013:.011;
 for(let i=-9;i<=9;i++)for(let j=4;j<=14;j++)for(let k=-11;k<=8;k++){
  const x=i*s,y=j*s+offset,z=k*s;
  if(mass(v,x,y,z))cells.add(i+','+j+','+k);
 }
 const out=[];
 for(const point of cells){
  const [i,j,k]=point.split(',').map(Number);
  if(neighbors.every(([x,y,z])=>cells.has((i+x)+','+(j+y)+','+(k+z))))continue;
  const x=i*s,y=j*s+offset,z=k*s,r=hash(i,j,k);
  out.push([x,y,z,s*1.025,s*1.025,s*1.028,tint(v,x,y,z,r),.91+.14*r]);
 }
 cached.set(p,out);return out;
}
