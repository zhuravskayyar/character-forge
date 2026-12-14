#!/usr/bin/env bash
set -euo pipefail
rustup target add wasm32-unknown-unknown
rustc --edition=2021 --target wasm32-unknown-unknown --crate-type=cdylib -C opt-level=3 -C panic=abort rust-core/lib.rs -o docs/rust-core.wasm
node scripts/test-rust-core.mjs
