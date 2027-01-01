# ![Bloody SQLite Browser](banner.svg)

Browse SQLite files on Linux, macOS or offline in a browser. Both clients use the same [Blood database library](https://github.com/bloody-solutions/bloody-sqlite) and Blood's bsqlite engine.

## Try SQL in your browser

[Open the playground](https://bloody-solutions.github.io/bloody-sqlite-browser/play/) or [start with books published since 2000](https://bloody-solutions.github.io/bloody-sqlite-browser/play/?example=recent). Choose **Run read-only**. The second example returns Milkman and Small Things Like These. Change 2000 to 1950 and run it again to include The Country Girls.

The [live docs](https://bloody-solutions.github.io/bloody-sqlite-browser/) also let you run the app inline. Hiding it keeps your session. A new tab starts with a fresh sample. Files and queries stay on your device. Use **Download copy** before leaving to keep changes.

## Choose a download

Get [v0.2.0](https://github.com/bloody-solutions/bloody-sqlite-browser/releases/tag/v0.2.0). Existing databases need no migration.

| Target | File | How to start |
| --- | --- | --- |
| Linux x86-64 | `bloody-sqlite-browser-v0.2.0-linux-x64.tar.gz` | Extract the whole archive. Keep the executable beside its lib directory. Run `./bloody-sqlite-browser` in a graphical session with Vulkan. |
| macOS 15+ arm64 | `bloody-sqlite-browser-0.2.0-macos-arm64.tar.gz` | Extract and run `./bloody-sqlite-browser` in Terminal. The binary is unnotarised. |
| WebAssembly, any host OS or CPU | `bloody-sqlite-browser-0.2.0-web-wasm32.html` | Download the HTML and open it in a current Chromium browser. It works offline. |

The standalone HTML already contains the WASM module. The separate `.wasm` file is for developers. See [runtime.mjs](web/runtime.mjs) for the internal host adapter. It passes files, input, time and random bytes to Blood. Blood runs SQL, manages database snapshots and renders the result grid.

## Appearance

Choose **System**, **Dark** or **Light** in the web toolbar. On desktop click **Theme** to cycle through them. Both apps remember your choice when local storage is available.

System follows the browser immediately and checks desktop settings every second. Linux uses the desktop portal or GNOME settings, with a light fallback. The web favicon follows the active palette.

## Use the web app

- Try the sample database or choose **Open file**. Use a checkpointed SQLite file up to 32 MiB. Close other writers first. The web app cannot import a separate WAL file.
- Choose a table or view to browse 50 rows at a time. Click a cell to read its full value. **Schema** lists definitions. The sidebar lists the first 1,000 objects.
- **Run read-only** or Ctrl/Cmd+Enter runs one statement and shows up to 500 rows. Use **Run on copy** to allow changes after confirmation.
- **Download copy** saves your edits as a separate database. Your original stays unchanged. Closing or refreshing the page discards the in-memory copy.

## Use the desktop app

Pass a database path at launch or paste a path into the toolbar and choose **Open read-only**. Filter the sidebar to find a table or view. **Data** shows 50 rows per page. Select a cell to inspect up to 16 KiB. **Schema** shows the SQL definition.

In **SQL**, enter one statement and press Ctrl+Enter or Cmd+Enter. Results show up to 500 rows. Use a SQL LIMIT to reduce work on large tables. The catalogue lists up to 10,000 objects.

To edit a file, choose **Open writable / create** and confirm each run. Changing the path resets write access. For a new file, run a statement such as the following.

```sql
CREATE TABLE notes(id INTEGER PRIMARY KEY, title TEXT NOT NULL);
```

Each run opens a fresh connection. Writes commit immediately. For transactions spanning multiple statements, use the [CLI](https://github.com/bloody-solutions/bloody-sqlite) with `--script`. Work on a backup first and check [bsqlite compatibility](https://github.com/anomalyco/blood/blob/v0.0.30/pkg/bsqlite/README.md#file-format-and-sql-support) before changing an existing database.

## Build and test

Install [Blood 0.0.30](https://github.com/anomalyco/blood/releases/tag/v0.0.30) and Git. On Apple Silicon use Xcode Command Line Tools 16.3 or newer. On Linux install Clang 19, a Vulkan driver, wgpu-native v29 and the [Blood UI development dependencies](https://github.com/anomalyco/blood/blob/v0.0.30/pkg/ui/README.md). Linux builds without a renderer can run the headless tests but cannot open a desktop window.

```sh
blood pkg lock
blood test --engine native
blood build --release -o ./bloody-sqlite-browser
./bloody-sqlite-browser notes.db
```

Build hosts are macOS 26 arm64 (targeting macOS 15 or newer) and Ubuntu 24.04 x86-64. [CI](.github/workflows/packages.yml) builds the Linux package with the organisation's pinned renderer setup. Run `make -j2 check` for desktop checks. Install sqlite3 for [benchmarks](BENCHMARKS.md).

For the web build on Ubuntu, use Node 24, npm, Clang and LLD 19, sqlite3 and Google Chrome. Put `/usr/lib/llvm-19/bin` on PATH. Set `CHROME` if the Chrome executable is elsewhere. Run `make web` to compile the module, test it offline in Chromium and package the HTML.

Run `make report` on Ubuntu to build, test and compare the two clients with sqlite3. The [Blood report](report.blood) updates [BENCHMARKS.md](BENCHMARKS.md) after the outputs match.

## Public interface

- The desktop CLI is `bloody-sqlite-browser [DB]` or `bloody-sqlite-browser --version`. The optional path opens read-only. The app exports no public library API.
- `--bench DB SQL` is a test hook for the SQL pane. It prints simple rows as TSV and refuses truncated results.
- Both clients follow SemVer. Release builds require matching manifest versions and tests on every target. Never move a published tag.
