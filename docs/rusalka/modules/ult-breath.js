// Vocal condensation, not a projectile: the air rolls forward from the lips, cools and
// falls toward the marsh. A short travel delay preserves the last breath between vowels.
const seal=x=>Math.min(1,Math.max(0,x)), smooth=x=>(x=seal(x),x*x*(3-2*x)), pi=Math.PI;
const envelope=(x,a,b,c,d)=>smooth((x-a)/(b-a))*(1-smooth((x-c)/(d-c)));
const pressure=t=>Math.max(envelope(t,.99,1.34,2.14,2.6)*.77,envelope(t,2.97,3.54,4.27,4.85)*.69,envelope(t,5.16,5.77,7.40,8.05)*(.70+.27*smooth((t-5.77)/.82)));
// Separate exhalations within each musical line: a consonant breaks the veil. These
// are sung vowel landmarks rather than an evenly spaced particle oscillator.
const swells=[[1.24,.25],[1.84,.32],[2.30,.20],[3.32,.37],[3.94,.26],[4.43,.30],[5.53,.33],[6.02,.21],[6.55,.29],[7.03,.32],[7.63,.32]];
const air=t=>{let a=0;for(let i=0;i<swells.length;i++){const c=swells[i][0],r=swells[i][1],q=Math.abs(t-c)/r;if(q<1)a=Math.max(a,smooth(1-q))}return a};
// Three local folds of the same volume; neither mesh nor camera rotates the character.
export function createUltBreath(T,root){
  const group=new T.Group();group.name='Пісня · перламутровий видих';group.visible=false;root.add(group);
  const lobes=[],N=25,M=4;
  const shades=[0xd7e2dc,0xc0adcf,0x9bb7c8,0x7094a1].map(c=>new T.Color(c)),c=new T.Color(),clock={value:0};
  for(let n=0;n<3;n++){
    const v=[],uv=[],rgb=[],idx=[];
    for(let i=0;i<=N;i++)for(let j=0;j<=M;j++){
      const u=i/N,h=j/M,k=i*(M+1)+j;
      v.push(0,0,0);uv.push(u,h);
      const pearl=Math.exp(-(((h-.28)/.25)**2)); // pseudo-volume for the software preview
      c.copy(shades[n===1?1:2]).lerp(shades[0],.28+pearl*.61).lerp(shades[3],u*u*.65);
      rgb.push(c.r,c.g,c.b,1);
      if(i<N&&j<M)idx.push(k,k+1,k+M+1,k+1,k+M+2,k+M+1);
    }
    const geo=new T.BufferGeometry(),pos=new T.Float32BufferAttribute(v,3);pos.setUsage(T.DynamicDrawUsage);
    geo.setAttribute('position',pos);const rgba=new T.Float32BufferAttribute(rgb,4);rgba.setUsage(T.DynamicDrawUsage);geo.setAttribute('color',rgba);geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);
    const mat=new T.MeshBasicMaterial({side:T.DoubleSide,transparent:true,opacity:.3,depthWrite:false,vertexColors:true,toneMapped:false});
    mat.forceSinglePass=true;
    mat.onBeforeCompile=shader=>{
      shader.uniforms.uVocalTime=clock;
      shader.vertexShader='varying vec2 vBreath;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vBreath=uv;');
      shader.fragmentShader='varying vec2 vBreath; uniform float uVocalTime;\n'+shader.fragmentShader
        .replace('#include <color_fragment>',`#include <color_fragment>
          vec2 b=vBreath; float u=b.x, pan=b.y;
          float roll=sin(14.1*u-1.6*uVocalTime+.7*sin(6.7*u+1.1*uVocalTime));
          float seam=.50+.16*roll+.07*sin(8.*u+.9*uVocalTime);
          float nacre=exp(-19.*(pan-seam)*(pan-seam));
          float rag=.87+.13*sin(21.*u+4.*pan-1.53*uVocalTime);
          diffuseColor.a*=(.55+.58*nacre)*rag;
          diffuseColor.rgb+=vec3(.04,.045,.055)*nacre;
        `);
    };
    const mesh=new T.Mesh(geo,mat);mesh.name=['Тепла пара','Холодний завиток','Перламутрова складка'][n];
    mesh.frustumCulled=false;mesh.renderOrder=23+n;group.add(mesh);lobes.push({mesh,geo,mat,pos,rgba});
  }
  function update(state){
    if(state?.mode!=='song'||!state.song||!state.mouth||!state.mouthForward){group.visible=false;return}
    const k=state.song.age+1;
    group.visible=k>1.003&&k<8.75;if(!group.visible)return;
    const lip=state.mouth,dir=state.mouthForward,act=state.songActing||{}, den=Math.hypot(dir.x,dir.z)||1;
    const fx=dir.x/den,fz=dir.z/den,rx=fz,rz=-fx;
    clock.value=k;
    const now=pressure(k),voice=seal(act.voice??now);
    for(let n=0;n<lobes.length;n++){
      const {mesh,pos,mat,rgba}=lobes[n],span0=[.008,.19,.28][n],span1=[1,.94,.86][n],age=.74;
      let max=0;
      for(let i=0;i<=N;i++){
        const s=i/N,u=span0+(span1-span0)*s;
        const emission=k-age*u, hist=pressure(emission),live=Math.max(0,hist+(voice-now)*(1-smooth(u/.30)));
        const puff=air(emission-.035*n);
        max=Math.max(live*puff,max);
        const mask=Math.max(0,Math.sin(pi*s))**.77;
        const wave=2.3*k-6.1*u+n*.60,fray=Math.sin(wave)*.71+Math.sin(11*u-1.22*k+n)*.29;
        const volume=.013+.067*smooth(u/.47),fold=(n===1?-1:n===2?1:0);
        const width=volume*mask*(.28+.72*puff)*(.61+.39*live)*[1.04,.61,.41][n]*smooth(live/.17);
        const roller=.060*Math.sin(pi*u)**1.4,spin=8.5*u-1.10*k+.36*n;
        const head=.025+.54*u+.09*Math.sin(pi*u)+roller*Math.cos(spin);
        const wander=.060*fray*u+.020*Math.sin(7.7*u+.90*k)*u+fold*(.008+.044*u)*mask;
        const drop=smooth(u)**1.55;
        const cy=lip.y*(1-drop)+.036*drop+dir.y*.095*Math.sin(pi*u)+.046*Math.sin(pi*u)*fray+.040*Math.sin(2*pi*u)*(1-u)+roller*Math.sin(spin)+fold*.020*Math.sin(1.7*pi*u);
        const cx=lip.x+fx*head+rx*wander,cz=lip.z+fz*head+rz*wander;
        const twist=1.04+.72*Math.sin(5.2*u-.89*k+n*.69),lat=Math.cos(twist),vert=Math.sin(twist);
        for(let j=0;j<=M;j++){
          const h=j/M*2-1;
          const alpha=(.10+.90*Math.max(0,Math.sin(pi*j/M))**.81)*puff*live*smooth(u/.09)*(1-smooth((u-.77)/.23));
          rgba.setW(i*(M+1)+j,alpha);
          const belly=(1-h*h)*(.51+.29*Math.sin(wave+u*3))*width;
          const shift=width*h*lat-belly*vert;
          pos.setXYZ(i*(M+1)+j,cx+rx*shift,cy+width*h*vert+belly*lat,cz+rz*shift);
        }
      }
      pos.needsUpdate=rgba.needsUpdate=true;mesh.visible=max>.01;mat.opacity=[.86,.62,.56][n]*(1-.10*(act.inhale||0));
    }
  }
  return {group,update,dispose(){for(const l of lobes){l.geo.dispose();l.mat.dispose()}root.remove(group)}};
}
