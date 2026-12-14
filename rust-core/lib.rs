//! Character Forge experimental numerical core, ABI v1.
//! Browser uses one batch per frame. Model, colors and quaternion construction stay in JS.
const CAP: usize = 256;
const IN: usize = 8;
const OUT: usize = 5;
static mut INPUT: [f64; CAP * IN] = [0.0; CAP * IN];
static mut OUTPUT: [f64; CAP * OUT] = [0.0; CAP * OUT];

#[no_mangle]
pub extern "C" fn abi_version() -> u32 { 1 }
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
