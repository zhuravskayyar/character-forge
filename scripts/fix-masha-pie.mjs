import fs from 'node:fs/promises';
const p='docs/index.html';let h=await fs.readFile(p,'utf8');
if(h.includes('MASHA_PIE_VISIBILITY_V11')){console.log('Pie fix already applied');process.exit(0)}
function rep(a,b,n=1){let count=h.split(a).length-1;if(count!==n)throw Error('Expected '+n+' matches, got '+count+': '+a);h=h.split(a).join(b)}
rep("let mat=mvTRS(held?[hand[0],hand[1]-.048,hand[2]+.055]:[0,-3,0],mvQeuler(0,yaw,0));W[I.Pie]=mat;mashaFeet(t)","/* MASHA_PIE_VISIBILITY_V11 */ viewer._mashaPieHeld=held;let mat=mvTRS([hand[0],held?hand[1]-.048:Math.max(.15,hand[1]-.048),hand[2]+.055],mvQeuler(0,yaw,0));W[I.Pie]=mat;mashaFeet(t)");
rep("let pose=viewer.pose,W=viewer.W,amb=viewer.amb;viewer.pose=viewer._emptyPose();viewer.W=new Array(viewer.J.length);mashaPose(t-.0001);","let pose=viewer.pose,W=viewer.W,amb=viewer.amb,pieHeld=viewer._mashaPieHeld;viewer.pose=viewer._emptyPose();viewer.W=new Array(viewer.J.length);mashaPose(t-.0001);");
rep("viewer.pose=pose;viewer.W=W;viewer.amb=amb;viewer._mashaOrigin={key,p}","viewer.pose=pose;viewer.W=W;viewer.amb=amb;viewer._mashaPieHeld=pieHeld;viewer._mashaOrigin={key,p}");
rep("function mashaPoseRaw(t){","function forgePiePartVisible(v,p){return !(v.jidx?.Pie!==undefined&&v.jidx?.Basket!==undefined&&p.ji===v.jidx.Pie&&v._mashaPieHeld!==true)}\nfunction mashaPoseRaw(t){");
rep("if(o.st[0]>st||st>o.st[1])continue;","if(o.st[0]>st||st>o.st[1]||!forgePiePartVisible(this,o))continue;",2);
rep("if (q.st[0] > st || st > q.st[1]) continue;","if (q.st[0] > st || st > q.st[1] || !forgePiePartVisible(this,q)) continue;");
rep("for(let p of this.parts)if(p.st[0]<=this.star&&this.star<=p.st[1])add.call(this,","for(let p of this.parts)if(p.st[0]<=this.star&&this.star<=p.st[1]&&forgePiePartVisible(this,p))add.call(this,");
rep("o.visible=p.st[0]<=visualStar&&visualStar<=p.st[1];","o.visible=p.st[0]<=visualStar&&visualStar<=p.st[1]&&forgePiePartVisible(viewer,p);");
rep("if(p.st[0]>rank||rank>p.st[1]||!viewer.W[p.ji])continue;","if(p.st[0]>rank||rank>p.st[1]||!viewer.W[p.ji]||!forgePiePartVisible(viewer,p))continue;");
await fs.writeFile(p,h);console.log('MASHA_PIE_VISIBILITY_V11: no underground parking; hidden in all renderers');
