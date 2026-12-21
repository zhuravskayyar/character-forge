/* Robin Hood R8 portrait. All shape comes from occupied lattice cells.
 * One facial voxel shared with the hood/feather structure; no primitives, loft meshes, or smooth normals.
 * Local joint is the base of the neck. +Y up, +Z front. */
import {voxelPart} from '../robin-r6/voxel.mjs?forgeRev=6d8e86fd7bd195a8951f';
import {bodyBases} from '../robin-r6/body.mjs?forgeRev=c462c91e385e8d7228e8&v=r6b';
export const headCellSize=.026;
const bounds=[[-.78,-.13,-.70],[.47,1.10,.40]],from=(x,a,b)=>Math.max(a,Math.min(x,b));
const skin={light:'#e6af83',base:'#cf936d',cheek:'#da9d74',dark:'#a46e58',deep:'#7c5042',blade:'#bd8663',brow:'#745437',browTop:'#966b43',root:'#694a34',hair:'#ac824f',hair2:'#c69b5c',wheat:'#efc663',wheatTip:'#f8d980',wheatShade:'#b98642',whiskerRoot:'#634226',eyeWhite:'#d3cfb1',iris:'#667a4a',pupil:'#282d2c',glint:'#f8e9c6',lips:'#78443a',lowerLip:'#aa6954',lash:'#48392f',eyeBasin:'#a77861'};
const swatches={
 ...skin,cap1:'#47583d',cap2:'#345b47',cap3:'#284d43',deep1:'#303f32',deep2:'#263f36',deep3:'#1c3531',
 fold1:'#536447',fold2:'#426a52',fold3:'#3c6857',thread1:'#778364',thread2:'#729474',thread3:'#729781',
 liner:'#2e4036',calico:'#b2a072',bronze:'#937747',brass:'#c19d5d',agedGold:'#d7bd77',rivet:'#e1cc91',
 maroon:'#683f33',russet:'#994738',copper:'#b76545',redLight:'#cd8b60',ochre:'#a38854',tan:'#c9ae73',bone:'#d8c39b',
 featherDark:'#3b594d',featherGreen:'#63806a',featherPale:'#a8a883',featherRed:'#97483c',featherRedLight:'#c26a54',browRim:'#293e34'};
/* Anchors at successive Y planes in voxel units: width, front Z, back Z.
   The jaw narrows toward its chin, cheek bone widens, brow retreats, crown rolls backward. */
const skull=[[2.4,2.35,7.38,-2.7],[3.3,4.35,8.0,-3.8],[4.4,6.05,8.36,-4.95],[6.35,7.86,8.53,-6.10],[8.65,8.0,8.0,-6.75],[11,8.55,8.16,-7.2],[15,8.35,8.25,-8.0],[18,8.41,8.45,-8.2],[21,7.85,8.0,-8.4],[23,7.2,6.9,-8.7],[25,5.7,5.4,-7.4],[26,3.8,3.6,-5.5],[27.2,0,0,-1.7]];
const hood=[[.3,4.6,4.0,-5.0],[3.6,6.8,5.5,-7.3],[6.4,8.6,7.0,-8.8],[11,10.45,8.2,-10.65],[15.9,10.95,9.1,-11.25],[20.7,11.55,9.6,-12.1],[24.3,10.65,8.35,-13.6],[27.1,9.1,6.3,-13.7],[29.8,7.45,3.4,-13.3],[31.7,5.1,.25,-11.9],[33.5,2.4,-3.3,-10.3],[34.6,0,-6.2,-6.3]];
const opening=[[.30,.54,0,0],[1.35,1.34,0,0],[2.65,3.10,0,0],[4.3,5.78,0,0],[6.8,7.55,0,0],[9.1,7.73,0,0],[12.95,8.0,0,0],[17.45,8.18,0,0],[20.05,7.31,0,0],[22.25,5.75,0,0],[23.15,1.54,0,0],[23.62,0,0,0]];
function row(y,rows){if(y<rows[0][0]||y>rows.at(-1)[0])return null;for(let i=1;i<rows.length;i++){const b=rows[i],a=rows[i-1];if(y<=b[0]){const k=(y-a[0])/(b[0]-a[0]);return [a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k,a[3]+(b[3]-a[3])*k];}}return null;}
// Cut the volume by flattering planar bands instead of using an ellipsoid; the small staircase shapes
// in the silhouette are actual visible cells, not colors painted on top of smooth or large faces.
function planeQ(x,w){const f=Math.abs(x)/Math.max(w,.04);return Math.max(0,f*f-.15)*.64+Math.max(0,f-.61)*.57;}
const rect=(x,y,x0,x1,y0,y1)=>x>=x0&&x<=x1&&y>=y0&&y<=y1;
// Sculpted comic-book facial hair. A stepped raised core and a darker root form two broad
// wings and a tapering chin brush. Grooves and swept tips are occupied/empty cell changes.
function moustacheShape(x,y){
 const u=Math.abs(x-.10),wingY=10.12-.46*Math.min(u,4.55)+Math.max(0,u-4.55)*1.48;
 // Shave the outside upper corner of each swept tip by one cell. The
 // cheek-side return of the draw string stays clear of the higher whisker.
 if(u>6.65||u<.22||(u>6.05&&y>11.25))return null;
 const breadth=u<3.65?1.54:u<5.30?1.08:.79,level=Math.abs(y-wingY);
 if(level>breadth)return null;
 const depth=(u<=3?1.91:u<=5.12?1.66:1.04)+Math.max(0,1.05-level)*.53;
 return {depth,color:level>breadth-.44||u>5.95?'whiskerRoot':y<wingY-.30?'wheatShade':'wheatTip',
    kind:'moustache',core:level<breadth*.63};
}
function beardShape(x,y){
 const u=Math.abs(x-.03),w=y<=1.0?.65:y<=2.4?.78+(y-1.0)*.64:y<=4.2?1.69+(y-2.4)*.85:y<6.45?3.20:2.05;
 if(y<.48||y>7.23||u>w)return null;
 const depth=.70+1.50*from(1-Math.abs(y-3.30)*.22,0,1)+.46*from(1-u/w,0,1);
 return {depth,color:u>w*.73||y>6.82?'whiskerRoot':u>w*.39||y<1.6?'wheatShade':u<.58?'wheatTip':'wheat',
    kind:'beard',core:u<w*.70};
}
function skullPaint(x,y,z,faceZ){
 const u=Math.abs(x),wall=z>=faceZ-.99;
 if(y>11&&y<21.5&&u>6.70&&z>2.35&&z<5.7&&y>12.2+(u-6.7)*1.3)return z>4.7?'hair2':'root';
 if(!wall)return z<.5||u>7.5?'dark':'base';
 if(y>20.95+(u<4.6?.66:.0)&&z>1.7 || (y>=18.68&&x<-3.40&&u<7.56&&y>20.18-(u-3.4)*.60)||(y>18.8&&x>5.0&&x<7.6))
  return z>5.2&&x+.53*y>8.6&&x+.42*y<14.1?'hair2':u>7?'root':'hair';
 const browY=16.48+(x>0?.23:0)+.29*Math.min(3.2,u-2.85);
 if(u>=1.9&&u<=7.48&&Math.abs(y-browY)<(u<5.65?.99:.67))return y>browY+.21?'browTop':'brow';
 const eyeY=14.85+.27*(x>0)+.093*(u-4.50);
 if(u>=2.45&&u<=6.87&&Math.abs(y-eyeY)<(.73-.21*Math.min(1,Math.abs(u-4.72)/2.40))){
  if(y>eyeY+.39||u>6.64||u<2.8)return 'lash';
  if(u>=3.28&&u<=5.4)return y>eyeY-.05&&u<4.18?'glint':y<eyeY-.27?'iris':'pupil';
  return 'eyeWhite';
 }
 if(u>=2.7&&u<=7.05&&y>13.45&&y<eyeY-.71)return 'eyeBasin';
 if(u<1.6&&y>11.05&&y<16.85){if(y<11.95&&u>.65&&z<faceZ-.27)return 'deep';return (x<.3?'light':'cheek');}
 if(u>=2.8&&u<=7.55&&y>10.9&&y<13.32&&y+u*.36>13.45)return u<5.1?'cheek':'blade';
 if(u>5.25&&u<8.18&&y>7.6&&y<12.2&&y+u*.57<15.2)return 'dark';
 const mouth=8.15+.09*x+.053*x*x;
 if(u<4.13&&Math.abs(y-mouth)<.53)return 'lips';
 if(u<2.7&&y<mouth-.45&&y>mouth-1.30)return 'lowerLip';
 if(u>4.3&&y>4.0&&y<7.23)return u<6.48?'blade':'dark';
 if(z>=faceZ-.37&&y>5.07&&y<7.16&&u<3.25)return 'cheek';
 return u>7.6?'dark':z>6.63&&u<4.6?'cheek':'base';
}
function face(x,y,z){
 const p=row(Math.max(y,2.4),skull);if(!p)return null;
 const [w,f,b]=p,u=Math.abs(x);
 const band=Math.min(1,Math.max(0,(w-u)/2.5)),lean=u/Math.max(w,.06);
 let faceZ=f-2.52*planeQ(x,w)-1.12*from((lean-.69)*3,0,1);
 if(u>3.1&&u<7.70&&y>9.9&&y<13.22)faceZ+=.52*band;
 if(y>10.3&&y<17.45&&u<2.18){
   const nose=y<11.83?2.54:y<14.7?1.86:y<16.4?1.13:.53;
   faceZ+=nose*Math.max(0,1-Math.abs(x+.12)*.39);
 }
 if(u>2.0&&u<7.0&&y>13.47&&y<16.1)faceZ-=.87;
 if(u>1.8&&u<7.48&&y>=16.1&&y<18.7)faceZ+=.57;
 if(y>7.28&&y<9.36&&u<3.45)faceZ+=.39;
 const hair=moustacheShape(x,y)??beardShape(x,y),rear=b+(f-b)*planeQ(x,w)*.29;
 if(hair&&z>=faceZ-.36&&z<=faceZ+hair.depth){
   if(hair.core&&z<faceZ+.48&&u>1.25)return 'whiskerRoot';
   return hair.color;
 }
 if(y<2.3||u>w||z<rear||z>faceZ)return null;
 return skullPaint(x,y,z,faceZ);
}
function hoodPaint(rank,x,y,z){
 // Turned hem droops in front on the left, while the crown points back, not up.
 const offset=rank===3?Math.max(0,y-18.5)*.11:rank===2?Math.max(0,y-21)*.035:-Math.max(0,y-22.0)*.13;
 const rowZ=row(y-offset,hood);if(!rowZ)return null;
 let [w,f,b]=rowZ;
 if(rank===1)w-=Math.max(0,1-Math.abs(y-25.5)/8.2)*.82;
 if(rank===2)w+=Math.max(0,1-Math.abs(y-23.9)/4.3)*.65;
 if(rank===3){
   w+=Math.max(0,1-Math.abs(y-24.5)/6.7)*1.30;
   // Tattered back tip has an actual notched silhouette, not painted tears.
   b-=Math.max(0,1-Math.abs(y-26.5)/7.0)*4.65;
   if(y<28&&y>25&&x>2.65&&z<-15.1)return null;
 }else b-=Math.max(0,1-Math.abs(y-27.5)/8.6)*(rank===1?.4:2.55);
 const lean=Math.max(0,(y-21)*(rank===3?.135:.045)),u=Math.abs(x-lean),q=planeQ(u,w);
 const hemLine=(23.3-.08*x-.026*x*x),hemBand=rank>1&&z>3.1&&Math.abs(y-hemLine)<(rank===3?1.09:.66);
 const front=f-4.35*q+(hemBand?(rank===3?1.32:.78):0),rear=b+4*q;
 if(u>w||z>front||z<rear)return null;
 const open=row(y+.25*Math.cos(x*.55),opening),edge=open?.[0]??0,rel=Math.abs(x+.15);
 const inside=open&&rel<edge&&z>(rel>5.5?1.85:-.50);
 if(inside)return null;
 // Tiny additional collar drape below brow shape is part of garment, not neck paint.
 const folded=front-z<1.52;
 // Real dark wool shows at the underside of the open hood; the upper green hem stays unswapped.
 if(open&&z>=3.1&&y>18.9&&y<23.2&&rel>=edge&&rel-edge<1.26&&front-z>.74)return 'browRim';
 if(hemBand&&folded&&z>5){if(rank===3)return Math.abs(x)<4.0&&Math.floor(x+y*1.77)%3===0?'agedGold':'bronze';return Math.abs(x)<4.0?'fold2':'thread2';}
 if(open&&folded&&Math.abs(rel-edge)<1.48&&z>2.7){
   if(rank===3&&rel>edge+.54&&(Math.floor(y+.52*rel)%3===0))return 'brass';
   if(rank===2&&rel>edge+.72&&Math.floor(y+rel*.56)%2===0)return 'ochre';
   return 'thread'+rank;
 }
 if(folded&&y>22.10&&y<24.75&&z>4.9&&Math.abs(y-(23.3-.08*x-.026*x*x))<1.17)
   return rank===3?((Math.floor(x+y*1.77)%3===0)?'agedGold':'bronze'):rank===2?'thread2':'fold1';
 if((y<8&&z>3&&rel>=edge)||z<-4.5&&y<12.6)return 'deep'+rank;
 // Fabric crease stripe follows the tip of the hood instead of adding flat separate pieces.
 const k=x-.24*(y-18)+1.2*Math.sin(z*.26);
 if(z<-.15&&y>19.65&&y<31.75&&k>=-.64&&k<=.65)return 'fold'+rank;
 if(y>=17&&z>3&&u>.75*w&&u<.91*w)return 'fold'+rank;
 if(y>27.5&&z<-3.8&&z>rear-.05&&z<rear+1.41)return 'deep'+rank;
 return 'cap'+rank;
}
function makeFill(rank){
 return function fill(X,Y,Z){
  const x=X/headCellSize,y=Y/headCellSize,z=Z/headCellSize;
  // A small leaf brooch is connected to its raised pin, not hovering above the skin.
  if(rank>1&&z>1.3&&z<2.8&&rect(x,y,-11.45,-9.6,19.65,22.55)&&Math.abs(.28*(y-21.1)+x+10.25)<.78)
   return rank===3&&y>21.2?'agedGold':'bronze';
  const hoodPix=hoodPaint(rank,x,y,z);
  if(hoodPix)return hoodPix;
  const f=face(x,y,z);if(f)return f;
  if(y>=-2.7&&y<6.8&&Math.abs(x)<4.0+(.26*Math.max(0,y))&&z>-(3.4+.12*y)&&z<3.2-.17*Math.min(0,y)){
    if(Math.abs(x)>2.7&&Math.abs(z)>2.4)return null;
    return y<.7||z<-1?'dark':'base';
  }
  return null;
 };
}
const cache=new Map();
export function headCellDefinition(rank){if(![1,2,3].includes(rank))throw new RangeError('Robin Head: invalid rank');
 return {cell:headCellSize,bounds,fill:makeFill(rank),materials:swatches,maxMerge:5};}
export function headVoxels(rank){if(!cache.has(rank))cache.set(rank,voxelPart(headCellDefinition(rank)));
 return cache.get(rank);}
export function headParts(rank,q={}){const base=bodyBases(q).neck;return [{part:headVoxels(rank),origin:base.origin,basis:base.basis}];}

