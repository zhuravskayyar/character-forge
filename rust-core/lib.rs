//! Character Forge experimental numerical core, ABI v2.
//! Browser uses one batch per frame. Model, colors and quaternion construction stay in JS.
const CAP: usize = 256;
const IN: usize = 8;
const OUT: usize = 5;
static mut INPUT: [f64; CAP * IN] = [0.0; CAP * IN];
static mut OUTPUT: [f64; CAP * OUT] = [0.0; CAP * OUT];

#[no_mangle]
pub extern "C" fn abi_version() -> u32 { 2 }
#[no_mangle]
pub extern "C" fn capacity() -> u32 { CAP as u32 }
#[no_mangle]
pub extern "C" fn input_ptr() -> *mut f64 { core::ptr::addr_of_mut!(INPUT).cast() }
#[no_mangle]
pub extern "C" fn output_ptr() -> *mut f64 { core::ptr::addr_of_mut!(OUTPUT).cast() }

fn ease(x: f64) -> f64 {
    let x = x.clamp(0.0, 1.0);
    x * x * (3.0 - 2.0 * x)
}

// Input: release,size,x,y,z,vx,vy,vz. Output: x,y,z,size,age.
// Inactive rows have size zero. No allocations or callbacks in the frame loop.
#[no_mangle]
pub extern "C" fn fracture_batch(count: u32, u: f64, duration: f64) -> u32 {
    if count as usize > CAP || !u.is_finite() || !duration.is_finite() || duration < 0.0 {
        return 0;
    }
    let input = input_ptr();
    let output = output_ptr();
    for i in 0..count as usize {
        // SAFETY: count <= CAP, each row lies in its own fixed-size static array.
        // Calls are synchronous in a single-threaded, non-shared WASM instance.
        let a = unsafe { core::slice::from_raw_parts(input.add(i * IN), IN) };
        let b = unsafe { core::slice::from_raw_parts_mut(output.add(i * OUT), OUT) };
        b.fill(0.0);
        let (release, size0, x, y0, z, vx, vy, vz) =
            (a[0], a[1], a[2], a[3], a[4], a[5], a[6], a[7]);
        if u < release || u >= 0.96 { continue; }
        let age = (u - release) * duration;
        let life = ((u - release) / (0.96 - release)).clamp(0.0, 1.0);
        let size = size0 * (1.0 - ease((life - 0.58) / 0.42));
        if size < 0.003 { continue; }
        let floor = 0.018_f64.max(size * 0.5 * 3.0_f64.sqrt());
        let g = 7.8;
        let ground_age = (vy + (vy * vy + 2.0 * g * (y0 - floor).max(0.0)).sqrt()) / g;
        let mut y = y0 + vy * age - 0.5 * g * age * age;
        if age > ground_age {
            let b_age = age - ground_age;
            let v = (g * ground_age - vy) * 0.24;
            y = floor + (v * b_age - 0.5 * g * b_age * b_age).max(0.0);
        }
        let travel = if age <= ground_age { age }
            else { ground_age + (1.0 - (-(age - ground_age) * 4.0).exp()) * 0.20 };
        b.copy_from_slice(&[x + vx * travel, floor.max(y), z + vz * travel, size, age]);
    }
    count
}

// Shared rigid skeleton math. One call for the entire parent-first rig.
const RIG_CAP: usize = 512;
const ROW: usize = 33; // parent + two column-major matrices (or FK translation/euler)
static mut RIG_IN: [f64; RIG_CAP * ROW] = [0.0; RIG_CAP * ROW];
static mut RIG_OUT: [f64; RIG_CAP * 16] = [0.0; RIG_CAP * 16];
type Mat = [f64; 16];
type Quat = [f64; 4];
#[no_mangle] pub extern "C" fn rig_capacity() -> u32 { RIG_CAP as u32 }
#[no_mangle] pub extern "C" fn rig_input_ptr() -> *mut f64 { core::ptr::addr_of_mut!(RIG_IN).cast() }
#[no_mangle] pub extern "C" fn rig_output_ptr() -> *mut f64 { core::ptr::addr_of_mut!(RIG_OUT).cast() }

fn mul(a: &Mat, b: &Mat) -> Mat {
    let mut o = [0.;16];
    for c in 0..4 { for r in 0..4 {
        o[c*4+r] = a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];
    }}
    o
}
fn inverse(m: &Mat) -> Mat {
    let (x,y,z)=(m[12],m[13],m[14]);
    [m[0],m[4],m[8],0.,m[1],m[5],m[9],0.,m[2],m[6],m[10],0.,
     -(m[0]*x+m[1]*y+m[2]*z),-(m[4]*x+m[5]*y+m[6]*z),-(m[8]*x+m[9]*y+m[10]*z),1.]
}
fn trs(t: [f64;3], q: Quat) -> Mat {
    let [x,y,z,w]=q;
    let (xx,yy,zz,xy,xz,yz,wx,wy,wz)=(x*x,y*y,z*z,x*y,x*z,y*z,w*x,w*y,w*z);
    [1.-2.*(yy+zz),2.*(xy+wz),2.*(xz-wy),0.,2.*(xy-wz),1.-2.*(xx+zz),2.*(yz+wx),0.,
     2.*(xz+wy),2.*(yz-wx),1.-2.*(xx+yy),0.,t[0],t[1],t[2],1.]
}
fn qmul(a: Quat,b: Quat)->Quat {
    let [x,y,z,w]=a;let [u,v,s,t]=b;
    [w*u+x*t+y*s-z*v,w*v-x*s+y*t+z*u,w*s+x*v-y*u+z*t,w*t-x*u-y*v-z*s]
}
fn euler(r:[f64;3])->Quat {
    let h=r.map(|v|v*std::f64::consts::PI/360.);
    let (sx,cx)=h[0].sin_cos();let (sy,cy)=h[1].sin_cos();let (sz,cz)=h[2].sin_cos();
    qmul(qmul([sx,0.,0.,cx],[0.,sy,0.,cy]),[0.,0.,sz,cz])
}
fn normalize(q:Quat)->Quat {
    let n=q[0].hypot(q[1]).hypot(q[2]).hypot(q[3]);
    q.map(|v|v/if n==0. {1.} else {n})
}
fn quat(m:&Mat)->Quat {
    let (a,b,c)=(m[0],m[5],m[10]);
    normalize(if a+b+c>0. {
        let s=2.*(1.+a+b+c).sqrt();[(m[6]-m[9])/s,(m[8]-m[2])/s,(m[1]-m[4])/s,s*0.25]
    } else if a>b&&a>c {
        let s=2.*(1.+a-b-c).sqrt();[s*0.25,(m[4]+m[1])/s,(m[8]+m[2])/s,(m[6]-m[9])/s]
    } else if b>c {
        let s=2.*(1.+b-a-c).sqrt();[(m[4]+m[1])/s,s*0.25,(m[9]+m[6])/s,(m[8]-m[2])/s]
    } else {
        let s=2.*(1.+c-a-b).sqrt();[(m[8]+m[2])/s,(m[9]+m[6])/s,s*0.25,(m[1]-m[4])/s]
    })
}
fn slerp(a:Quat,mut b:Quat,t:f64)->Quat {
    let mut dot=0.;for k in 0..4{dot+=a[k]*b[k];}
    if dot<0.{b=b.map(|v|-v);dot=-dot;}
    dot=dot.min(1.);
    let mut q=[0.;4];
    if dot>0.9995 {for k in 0..4{q[k]=a[k]+(b[k]-a[k])*t;}}
    else {let th=dot.acos();let den=th.sin();let u=((1.-t)*th).sin();let v=(t*th).sin();for k in 0..4{q[k]=(a[k]*u+b[k]*v)/den;}}
    normalize(q)
}
fn mat_at(a:&[f64],i:usize)->Mat {a[i..i+16].try_into().unwrap()}
fn parent(p:f64,i:usize)->Option<Option<usize>> {
    if p == -1. {Some(None)}
    else if p.is_finite() && p>=0. && p.fract()==0. && p<(i as f64) {Some(Some(p as usize))}
    else {None}
}
// mode 0: world-pose blend; mode 1: Euler FK, base position/yaw supplied separately.
// Invalid input returns 0; JS only installs a complete successful result.
#[no_mangle]
pub extern "C" fn rig_batch(count:u32,mode:u32,t:f64,x:f64,y:f64,z:f64,yaw:f64)->u32 {
    let n=count as usize;
    if n==0||n>RIG_CAP||mode>1||![t,x,y,z,yaw].iter().all(|v|v.is_finite())|| (mode==0 && !(0. ..=1.).contains(&t)) {return 0;}
    // SAFETY: disjoint static buffers; one synchronous single-threaded instance.
    let a=unsafe{core::slice::from_raw_parts(rig_input_ptr(),n*ROW)};
    let out=unsafe{core::slice::from_raw_parts_mut(rig_output_ptr(),n*16)};
    let base=trs([x,y,z],euler([0.,yaw,0.]));
    for i in 0..n {
        let row=i*ROW;
        let Some(p)=parent(a[row],i) else{return 0;};
        let m=if mode==0 {
            if !a[row+1..row+33].iter().all(|v|v.is_finite()){return 0;}
            let aa=mat_at(a,row+1);let bb=mat_at(a,row+17);
            if t==0. {aa} else if t==1. {bb} else {
                let (ma,mb)=match p {
                    Some(j)=>(mul(&inverse(&mat_at(a,j*ROW+1)),&aa),mul(&inverse(&mat_at(a,j*ROW+17)),&bb)),
                    None=>(aa,bb)
                };
                let q=slerp(quat(&ma),quat(&mb),t);
                let m=trs([ma[12]+(mb[12]-ma[12])*t,ma[13]+(mb[13]-ma[13])*t,ma[14]+(mb[14]-ma[14])*t],q);
                match p {Some(j)=>mul(&mat_at(out,j*16),&m),None=>m}
            }
        } else {
            if !a[row+1..row+7].iter().all(|v|v.is_finite()){return 0;}
            let m=trs([a[row+1],a[row+2],a[row+3]],euler([a[row+4],a[row+5],a[row+6]]));
            match p {Some(j)=>mul(&mat_at(out,j*16),&m),None=>mul(&base,&m)}
        };
        if !m.iter().all(|v|v.is_finite()){return 0;}
        out[i*16..i*16+16].copy_from_slice(&m);
    }
    count
}
