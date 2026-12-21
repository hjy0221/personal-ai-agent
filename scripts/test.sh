#!/bin/bash
set -eu
pnpm ui
cargo fmt --all -- --check
cargo clippy --workspace --all-targets -- -D warnings
cargo test --workspace
cargo build --workspace
pnpm exec tsc --noEmit
