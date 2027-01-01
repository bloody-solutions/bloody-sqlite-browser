# bloody-sqlite-browser

Browse local SQLite files in a native desktop app written in [Blood](https://github.com/anomalyco/blood). The window, SQL editor, table grid and database calls all use Blood. The client imports the [bloody-sqlite library](https://github.com/bloody-solutions/bloody-sqlite) directly.

## Open a database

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

[GitHub Actions](https://github.com/bloody-solutions/bloody-sqlite-browser/actions/workflows/check.yml) checks macOS and Linux. Successful macOS jobs include a command-line executable for Apple Silicon. Extract the ZIP and the enclosed tar archive before launching it. The build is unnotarised.

## Version and platforms

The desktop app uses SemVer 0.1.0. Its release target is macOS arm64. CI builds and tests on macOS 15 arm64 and Ubuntu 24.04 x86-64. Linux is a headless test host. Run `make -j2 check` with Make and the tools above. Install sqlite3 for [benchmarks](BENCHMARKS.md).

- The public CLI is `bloody-sqlite-browser [DB]` or `bloody-sqlite-browser --version`. The optional path opens read-only. The app exports no library API.
- `--bench DB SQL` is a test hook for the SQL pane. It prints simple rows as TSV and refuses truncated results.
- For a release, tag a tested commit with `v` and the manifest version. CI tests both hosts and checks the tag, binary version and architecture before publishing the macOS archive. Never move a published tag.
