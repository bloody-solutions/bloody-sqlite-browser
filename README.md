# ![Bloody SQLite Browser](banner.svg)

Browse SQLite files on Linux, macOS or offline in a browser. Both clients use the same [Blood database library](https://github.com/bloody-solutions/bloody-sqlite) and Blood's bsqlite engine.

[Open the playground](https://bloody-solutions.github.io/bloody-sqlite-browser/play/) or [try a query](https://bloody-solutions.github.io/bloody-sqlite-browser/play/?example=recent). Change the year from 2000 to 1950 to include *The Country Girls*.

## Before you edit

- **Browser** edits stay in memory on your device. Your original stays unchanged. Download a copy before refreshing or closing the tab. Hiding the [inline playground](https://bloody-solutions.github.io/bloody-sqlite-browser/) keeps your session.
- **Desktop** opens files read-only by default. Each confirmed write commits immediately. Changing paths resets write access. Back up the file and check [bsqlite compatibility](https://github.com/anomalyco/blood/blob/v0.0.30/pkg/bsqlite/README.md#file-format-and-sql-support) first.
- Each desktop run opens a new connection. For transactions spanning statements, use the [CLI](https://github.com/bloody-solutions/bloody-sqlite) with `--script`.

## Limits

Close other writers and checkpoint the database before importing it in the browser. The browser cannot read a separate WAL file.

| Limit | Browser | Desktop |
| --- | ---: | ---: |
| Objects listed | 1,000 | 10,000 |
| Rows per page | 50 | 50 |
| Rows per query | 500 | 500 |

- Browser imports are limited to 32 MiB. Desktop cell previews show up to 16 KiB.
- Ctrl/Cmd+Enter runs one statement. Use `LIMIT` to reduce work on large tables.

## Downloads

Get [v0.2.0](https://github.com/bloody-solutions/bloody-sqlite-browser/releases/tag/v0.2.0). Existing databases need no migration.

| Target | File | How to start |
| --- | --- | --- |
| Linux x86-64 | `bloody-sqlite-browser-v0.2.0-linux-x64.tar.gz` | Extract the whole archive. Keep the executable beside its lib directory. Run `./bloody-sqlite-browser` in a graphical session with Vulkan. |
| macOS 15+ arm64 | `bloody-sqlite-browser-0.2.0-macos-arm64.tar.gz` | Extract and run `./bloody-sqlite-browser` in Terminal. The binary is unnotarised. |
| WebAssembly, any host OS or CPU | `bloody-sqlite-browser-0.2.0-web-wasm32.html` | Download the HTML and open it in a current Chromium browser. It works offline. |

The offline HTML includes WASM. The separate module is for developers. See the [browser adapter](web/runtime.mjs).

## Build and test

- Install [Blood 0.0.30](https://github.com/anomalyco/blood/releases/tag/v0.0.30) and Git. Run `blood pkg lock` and `make -j2 check` for the native tests and release build.
- Build hosts are macOS 26 arm64 and Ubuntu 24.04 x86-64. [CI](.github/workflows/packages.yml) pins the Linux renderer.
- macOS builds target Apple Silicon and need Xcode Command Line Tools 16.3+. Linux builds need Clang 19 and the [Blood UI dependencies](https://github.com/anomalyco/blood/blob/v0.0.30/pkg/ui/README.md). Headless tests work without Vulkan.
- For `make web` on Ubuntu, use Node 24, npm, Clang and LLD 19, sqlite3 and Chrome. Add `/usr/lib/llvm-19/bin` to PATH. Set `CHROME` for a custom executable path.
- `make report` compares both clients with sqlite3 on Ubuntu. The [Blood report](report.blood) updates [BENCHMARKS.md](BENCHMARKS.md) only when outputs match.

## Public interface

- The desktop CLI is `bloody-sqlite-browser [DB]` or `bloody-sqlite-browser --version`. The optional path opens read-only. The app exports no public library API.
- `--bench DB SQL` is a test hook for the SQL pane. It prints simple rows as TSV and refuses truncated results.
- Both clients follow SemVer. Release builds require matching manifest versions and tests on every target. Never move a published tag.
