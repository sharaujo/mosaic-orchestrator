# Preserved third-party terms and corresponding source — Linux

The consolidated index is `../THIRD-PARTY-NOTICES-LINUX.md`. The Linux DEB installs
that index as `/usr/lib/mosAIco/THIRD-PARTY-NOTICES.md` and this directory as
`/usr/lib/mosAIco/THIRD_PARTY_LICENSES/`. The Windows installers use the separate
`../THIRD_PARTY_LICENSES/` tree; neither package carries the other platform's terms.

- `native/`, `fonts/`: original upstream legal texts for the statically linked
  Sherpa ONNX generation and the embedded fonts.
- `npm/`, `cargo/`: legal texts copied from the installed, locked packages resolved
  for `x86_64-unknown-linux-gnu`. This conservative set also preserves available
  build-tool notices; a file's presence here does not claim that the entire package
  is in the executable.
- `overrides/`: original texts retrieved from an identified upstream revision when
  the published package omitted its legal file. `overrides.json` explains their origin.
- `sources/`: exact upstream archives for MPL-covered Eigen/Rust code.
- `sources/mosaico-source.zip`: generated corresponding application source, mapped
  into the DEB at bundle time. Its `SOURCE-MANIFEST.json` lists hashes for the
  included source, assets, build/install scripts and legal resources.
- `dependency-sources.json`: locked public package archives and upstream source
  repositories needed with the supplied application source.
- `components.json`: the Linux component decisions and concrete obligations,
  including the system libraries the DEB depends on but does not copy.
- `inventory.json`: Linux dependency evidence, including non-shipped candidates.
- `distribution.json`: normalized text/binary digests and package notice coverage.
- `provenance.json`: retrieved upstream paths and original source-byte hashes.

## Versioning policy

| Content | Policy |
| --- | --- |
| Consolidated notices, this README, component decisions, provenance, overrides and original legal texts | TRACKED SOURCE OF TRUTH |
| Original Eigen/Rust source archives | TRACKED SOURCE OF TRUTH (pinned upstream source inputs) |
| `inventory.json`, `distribution.json`, `dependency-sources.json`, collected `npm/` and `cargo/` notices | GENERATED + TRACKED |
| Application `mosaico-source.zip`, its receipt/internal manifest and bundle outputs | GENERATED + NOT TRACKED |

## Regeneration and checks

Use Node.js 24 and the repository's Rust toolchain on Linux x86_64 (the generator
reads the Linux npm installation and `cargo metadata --filter-platform
x86_64-unknown-linux-gnu --locked --offline`):

```sh
npm ci
cargo fetch --manifest-path src-tauri/Cargo.toml --locked
node scripts/license-inventory.mjs --profile linux
node scripts/license-inventory.mjs --profile linux --check
node scripts/license-distribution.mjs prepare --profile linux
npm run tauri -- build --target x86_64-unknown-linux-gnu --bundles deb --config src-tauri/tauri.release.linux.json
node scripts/license-distribution.mjs check --profile linux --artifacts src-tauri/target/x86_64-unknown-linux-gnu/release/bundle/deb/mosAIco_<version>_amd64.deb
```

Normal CI runs `node scripts/license-inventory.mjs --check --source-only --profile linux`
next to the Windows check. The artifact check extracts the DEB with `dpkg-deb`
without installing it, then validates control metadata (amd64, version, declared
runtime dependencies), every legal resource, the legal manifest and the
corresponding-source digest.
