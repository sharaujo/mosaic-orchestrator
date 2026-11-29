# Third-party notices — Linux distribution

mosAIco remains **AGPL-3.0-or-later**. Third-party components retain their own terms. This index covers the Linux x86_64 (amd64) DEB release configuration. The Windows installers have their own index, THIRD-PARTY-NOTICES.md, because their redistributed components and obligations differ.

The DEB installs this index as /usr/lib/mosAIco/THIRD-PARTY-NOTICES.md and the complete legal directory as /usr/lib/mosAIco/THIRD_PARTY_LICENSES/. The executable is /usr/bin/mosaico.

The exact corresponding application source is included as THIRD_PARTY_LICENSES/sources/mosaico-source.zip. It contains source, assets, build/install scripts, legal resources and a file-hash manifest. Model weights are downloaded separately and are not in the package.

No AppImage is published for this release line. An AppImage would copy the distribution's desktop libraries (WebKitGTK, GTK, GLib, GStreamer and others, several under LGPL) into the package, which needs its own source-delivery arrangement; it is deferred until that arrangement exists.

## Component classification

CLEAR means no additional notice/source restriction was identified for that item. CLEAR WITH NOTICE means its required original texts/attribution are supplied. NEEDS SOURCE NOTICE identifies a source-delivery obligation fulfilled by the accompanying exact source archives and original terms. UNKNOWN or BLOCKER would stop the release validator; neither remains among the identified redistributed components. BUNDLED components are inside the DEB. SYSTEM DEPENDENCY components are declared in the DEB Depends field and installed by the distribution, not copied into the DEB. BUILD ONLY tools are used to produce the package and are not shipped.

| Component | Version | License | Delivery | Notice/source necessary | Status |
| --- | --- | --- | --- | --- | --- |
| mosAIco | application version in package.json / SOURCE-MANIFEST.json | AGPL-3.0-or-later | BUNDLED | The full corresponding application source is installed as sources/mosaico-source.zip; it includes build/install scripts, legal resources and a content manifest. The AGPL remains the application license. | NEEDS SOURCE NOTICE |
| Sherpa ONNX C API/core | 2.0.1 | Apache-2.0 | BUNDLED (static) | Preserve the supplied original copyright/license/NOTICE texts. | CLEAR WITH NOTICE |
| ONNX Runtime | 1.28.2 | MIT + dependency notices | BUNDLED (static) | Deliver the complete upstream ThirdPartyNotices; the exact Eigen source selected by this ONNX build is supplied alongside its MPL notice. | NEEDS SOURCE NOTICE |
| utf8proc | 2.12.0 | MIT + Unicode data terms | BUNDLED (static) | Preserve the supplied original copyright/license/NOTICE texts. | CLEAR WITH NOTICE |
| kaldi-native-fbank | 1.22.4 | Apache-2.0 | BUNDLED (static) | Preserve the supplied original copyright/license/NOTICE texts. | CLEAR WITH NOTICE |
| kaldi-decoder | 0.3.0 | Apache-2.0 | BUNDLED (static) | Preserve the supplied original copyright/license/NOTICE texts. | CLEAR WITH NOTICE |
| kaldifst | 1.8.0 | Apache-2.0 | BUNDLED (static) | Preserve the supplied original copyright/license/NOTICE texts. | CLEAR WITH NOTICE |
| OpenFST / fstfar | 1.8.5-2026-07-09 | Apache-2.0 | BUNDLED (static) | Preserve the supplied original copyright/license/NOTICE texts. | CLEAR WITH NOTICE |
| KissFFT | febd4caeed32e33ad8b2e0bb5ea77542c40f18ec | BSD-3-Clause | BUNDLED (static) | Preserve the supplied original copyright/license/NOTICE texts. | CLEAR WITH NOTICE |
| simple-sentencepiece / darts / threadpool | 0.7 | Apache-2.0 / BSD-2-Clause / Zlib | BUNDLED (static) | Preserve the supplied original copyright/license/NOTICE texts. | CLEAR WITH NOTICE |
| Eigen (Sherpa headers) | 5.0.1 | MPL-2.0 | BUNDLED (static) | Unmodified exact source archive and original notices are supplied. MPL applies to covered files; it does not relicense the separate application. | NEEDS SOURCE NOTICE |
| nlohmann JSON | 3.12.0 | MIT | BUNDLED (static) | Preserve the supplied original copyright/license/NOTICE texts. | CLEAR WITH NOTICE |
| CaskaydiaCove / Nerd Fonts | Cascadia 2407.24 / Nerd Fonts 3.5.0 | OFL-1.1 / CC-BY-4.0 / MIT / Apache-2.0 / Bitstream Vera / Unlicense | BUNDLED | Preserve base-font and glyph notices. Attribution and changes are documented in fonts/ATTRIBUTION.md. No trademark permission is inferred. | CLEAR WITH NOTICE |
| Rust CSS/selector/formatting helpers | cssparser 0.36.0; macros 0.6.1; selectors 0.36.1; dtoa-short 0.3.5; option-ext 0.2.0 | MPL-2.0 | BUNDLED | The exact registry source crates and full original notices are supplied conservatively, including build/generated-output candidates. No modified covered file is asserted. | NEEDS SOURCE NOTICE |
| Ghostty adapted source | project adaptation; upstream MIT notice pinned | MIT | Source archive only | MIT attribution for adapted shim/source is retained in the supplied application source. | CLEAR WITH NOTICE |
| SQLite | 3.45.0 | Public domain | BUNDLED (static) | No license/source restriction is imposed by the SQLite authors; the original blessing is preserved. | CLEAR |
| Zstandard | 1.5.7 (zstd-sys 2.1.2) | BSD-3-Clause (selected) | BUNDLED (static) | Use the BSD option and preserve its original notice; an unselected GPL alternative in source/legal files does not relicense the app. | CLEAR WITH NOTICE |
| libbzip2 | 1.0.8 (bzip2-sys 0.1.13) | bzip2-1.0.6 | BUNDLED (static) | The release build compiles the vendored 1.0.8 source statically; preserve the full Julian Seward custom permissive notice and original-source attribution. A build host with libbz2 headers links the distribution's libbz2.so.1.0 instead, which the DEB also declares as libbz2-1.0. | CLEAR WITH NOTICE |
| ring / BoringSSL-derived crypto | 0.17.14 | Apache-2.0 AND ISC AND MIT | BUNDLED (static) | Preserve all package and vendored-code license/notice texts. | CLEAR WITH NOTICE |
| Linux desktop runtime: WebKitGTK 4.1, JavaScriptCoreGTK, GTK 3 / GDK, gdk-pixbuf, cairo, GLib / GObject / GIO, libsoup 3, D-Bus, ALSA, xclip, wl-clipboard | provided by the installing distribution | LGPL-2.1-or-later / LGPL-2.0-or-later / MIT / GPL-2.0-or-later tools, as published by the distribution | SYSTEM DEPENDENCY | Declared in the DEB Depends field and installed by the distribution package manager, whose archive provides their sources. No copy of these libraries or tools is in the DEB. | CLEAR |
| Tauri CLI / bundler, Rust toolchain, Node.js toolchain | build environment | Various permissive | BUILD ONLY | Produce the package; not shipped. | CLEAR |

## Native generation and exclusions

The wrapper and sys crate are both pinned to 2.0.1, with the matching sherpa-onnx-v2.0.1-linux-x64-static-lib archive. Its SHA-256 is 55cfadf65ba50d0afc1a802b7a337942819e51c94a5b5a384def1978f7c70871. The static ONNX Runtime library inside it reports version 1.28.2.

The 11 sys-selected static libraries cover Sherpa C API/core, kaldi-decoder, kaldi-native-fbank, kaldifst, OpenFST/fstfar, KissFFT, ONNX Runtime, simple-sentencepiece and utf8proc. The archive also contains a C++ API and a PortAudio static library; the sys build script does not link either. The release executable's dynamic dependencies (ELF NEEDED, Ubuntu 22.04 build) are only distribution libraries: libc, libm, libstdc++, libgcc_s, libasound, libdbus-1, GTK/GDK 3, gdk-pixbuf, cairo, GLib/GObject/GIO, WebKitGTK 4.1, JavaScriptCoreGTK 4.1 and libsoup 3. SQLite, Zstandard, bzip2 and ring are compiled into the executable. The helper mosaico-orchestrator-mcp needs only libc and libgcc_s.

eSpeak NG, external piper-phonemize and the old eSpeak UCD tools are **not redistributed as runtime code**, exactly as in the Windows generation.

The Windows-only components — the Microsoft WebView2 bootstrapper, NSIS, WiX, the Microsoft CRT fragments and their terms — are absent from the Linux package and from its legal directory. The release validator rejects them if they return.

## Original legal texts and source availability

Every component row points to its full original terms through THIRD_PARTY_LICENSES/components.json. The native/ and fonts/ directories preserve original texts, including copyright and NOTICE material. The npm/ and cargo/ directories preserve the legal files of the locked dependency set resolved for x86_64-unknown-linux-gnu. overrides.json identifies upstream legal texts when a published package omitted them. No generic license template with invented copyright is substituted.

The dependency inventory is deliberately broader than a binary inventory: build tools, type definitions, other-platform lock entries and normal dependency candidates are labeled. Production frontend modules are MIT/ISC/BSD/Apache or similarly permissive; DOMPurify's Apache-2.0 option is selected from MPL-2.0 OR Apache-2.0. Vite removes comments, so legal delivery relies on these installed files rather than minified comments.

The exact upstream source archives for both Eigen inputs and the MPL Rust helpers are in sources/. MPL file-level obligations do not relicense the separate AGPL application. The AGPL application has its own complete corresponding-source archive.

## Font attribution

All four CaskaydiaCove Nerd Font Mono TTFs match the official Nerd Fonts 3.5.0 CascadiaCode distribution, based on Cascadia 2407.24. Read fonts/ATTRIBUTION.md for the credited projects and the upstream changes. mosAIco did not modify those four files. Font/glyph software licensing does not grant trademark endorsement.

## Reproduction and release enforcement

See THIRD_PARTY_LICENSES/README.md for commands and the installed layout. On Linux, run npm ci, then node scripts/license-inventory.mjs --profile linux to regenerate dependency evidence and materialize package legal texts. node scripts/license-inventory.mjs --profile linux --check verifies the full inventory; the --source-only variant validates versioned inputs and legal/source-file digests without npm/Rust caches and is used by normal CI.

The release workflow calls node scripts/license-distribution.mjs prepare --profile linux before the Linux release-profile build, and check --profile linux --artifacts on the resulting DEB before upload. The checker extracts the DEB with dpkg-deb without installing or running it, and validates its architecture, version, declared runtime dependencies, the complete legal resource tree, the corresponding-source snapshot and payload hashes. Missing, stale or changed mandatory files stop publication.
