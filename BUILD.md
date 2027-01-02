# Build and test

Install [Blood 0.0.30](https://github.com/anomalyco/blood/releases/tag/v0.0.30) and Git. On Apple Silicon use Xcode Command Line Tools 16.3 or newer. On Linux install Clang 19, a Vulkan driver, wgpu-native v29 and the [Blood UI development dependencies](https://github.com/anomalyco/blood/blob/v0.0.30/pkg/ui/README.md). Linux builds without a renderer can run the headless tests but cannot open a desktop window.

```sh
blood pkg lock
blood test --engine native
blood build --release -o ./bloody-sqlite-browser
./bloody-sqlite-browser notes.db
```

Build hosts are macOS 26 arm64 (targeting macOS 15 or newer) and Ubuntu 24.04 x86-64. [CI](.github/workflows/packages.yml) builds the Linux package with the organisation's pinned renderer setup. Run `make -j2 check` for desktop checks. Install sqlite3 for [benchmarks](BENCHMARKS.md).

For the web build on Ubuntu, use Node 24, npm, Clang and LLD 19, sqlite3, curl, Google Chrome and a matching ChromeDriver. Put `chromedriver` on PATH or set `CHROMEWEBDRIVER` to its directory. Put `/usr/lib/llvm-19/bin` on PATH. Set `CHROME` if the Chrome executable is elsewhere. Run `make web` to compile the database and [Bloody Editor](https://github.com/bloody-solutions/bloody-editor) modules, test the editor and database offline in Chromium and package them in one HTML file.

Run `make report` on Ubuntu to build, test and compare the two clients with sqlite3. The [Blood report](report.blood) updates [BENCHMARKS.md](BENCHMARKS.md) after the outputs match.

## Public interface

- The desktop CLI is `bloody-sqlite-browser [DB]` or `bloody-sqlite-browser --version`. The optional path opens read-only. The app exports no public library API.
- `--bench DB SQL` is a test hook for the SQL pane. It prints simple rows as TSV and refuses truncated results.
- Both clients follow SemVer. Release builds require matching manifest versions and tests on every target. Never move a published tag.
