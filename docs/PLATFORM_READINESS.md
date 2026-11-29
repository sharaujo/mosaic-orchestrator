# Platform readiness for mosAIco

This is a release gate, not a claim that installers for every operating system have been tested.
Builds and test results from one operating system do not establish runtime compatibility on the others.

| Platform | Planned bundle | Build environment | Current evidence |
| --- | --- | --- | --- |
| Windows x64 | NSIS `.exe` and MSI `.msi` | Windows with MSVC, Rust, Node.js and WebView2 | Local frontend build, tests, Rust check and NSIS bundle have succeeded. The orchestration board was exercised by the owner. |
| macOS Apple Silicon | app bundle and DMG | macOS runner, Xcode tools, Rust aarch64 target, pinned GhosttyKit | Release build temporarily disabled; no macOS build or native test has been completed. |
| macOS Intel | app bundle and DMG | macOS runner, Xcode tools, Rust x86_64 target, pinned GhosttyKit | Release build temporarily disabled; no macOS build or native test has been completed. |
| Linux x64 | deb (from v1.7.7); AppImage deferred | Ubuntu 22.04 with WebKitGTK 4.1, Rust and Node.js | The release DEB is built on Ubuntu 22.04, its control metadata and legal payload are verified, and the extracted package passes a WebDriver smoke test under Xvfb: onboarding, project creation, a Shell PTY command, restart restoration, a native browser pane, agent CLI detection and an X11 clipboard round trip. Also smoke-tested on Ubuntu 26.04 (WSL). The statically linked speech runtime transcribes a pinned reference WAV correctly with the Zipformer Small model (`real_stt_zipformer_small`, run by the Linux package check). Live microphone capture, notifications and Wayland sessions have not been exercised on Linux. |

## Linux packaging decisions

- **DEB only.** The DEB depends on the distribution's WebKitGTK 4.1, GTK 3, ALSA, libbz2, D-Bus,
  `xclip` and `wl-clipboard` instead of copying them. An AppImage would bundle about 280 MB of those desktop
  libraries (several under LGPL), which needs its own source-delivery arrangement; it is deferred.
- **Speech runtime.** Sherpa ONNX 2.0.1 and ONNX Runtime 1.28.2 are linked statically from the
  `sherpa-onnx-v2.0.1-linux-x64-static-lib` archive, so the package carries no speech `.so` file.
  The legal profile for this generation is `THIRD_PARTY_LICENSES_LINUX/`.
- **Package name.** Tauri derives the Debian package name `mos-a-ico` from the product name; the
  command is `mosaico` and the resources live in `/usr/lib/mosAIco/`.
- **WSLg.** Under WSLg the WebKitGTK window can stay blank unless
  `WEBKIT_DISABLE_DMABUF_RENDERER=1` is set; this was not observed under Xvfb.

## Work required before distributing macOS and the Linux AppImage

1. Run the build and tests on each native operating system. Before re-enabling the macOS build,
   confirm the pinned GhosttyKit download is available and its checksum still matches.
2. Open the resulting app on both macOS architectures. On Linux, still test orchestration
   delegation, Git operations, notifications and live microphone dictation on a desktop session.
   Verify that the Codex MCP and hook shell bridges work with `sh` and `curl`.
3. Before an AppImage, decide how to deliver the sources of the bundled LGPL/GPL desktop libraries.
   The AppImage baseline affects glibc compatibility; use an old enough build image. Check
   GStreamer media handling for voice and browser audio inside the AppImage.
4. Configure an Apple Developer ID Application certificate and notarization credentials before
   offering a public DMG. An ad-hoc signed app is only suitable for development testing.
5. Updater artifact generation is currently disabled in the release-only Tauri config. Before
   offering automatic updates, configure artifact signing, a verified public key and endpoint,
   then test installation on each platform.
6. Review third-party binary redistribution requirements for GhosttyKit and the bundled speech
   libraries. Preserve upstream copyright and license notices.

The repository directory name does not determine the installed application name. The installed
product, bundle identifier, icons, command, and installer metadata use mosAIco. The source tree
retains copyright and historical references required to describe its upstream origin accurately.
