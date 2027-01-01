- Before starting work, read and follow the [Bloody Solutions guidelines](https://github.com/bloody-solutions/.github/blob/main/AGENTS.md).
- If offline, use `AGENTS.md` from a local clone of `bloody-solutions/.github`.

## Build and test

- Use Blood 0.0.30. See [README.md](README.md) for platform dependencies.
- Run `blood pkg lock` and `blood check` from the repository root.
- Run `blood test --engine native`. Use temporary databases for tests.
- Build with `blood build --release -o ./bloody-sqlite-browser`.

## Make targets

- `make` builds `./bloody-sqlite-browser`.
- `make -j2 check` checks file sizes, types, native tests and the release build.
- `make bench` needs the sqlite3 CLI. It checks the build first and compares the same queries and output on one machine.
- `make ci` runs the full Linux checks. Keep shared setup in the organisation workflow.

## Design trade-offs

[DB Browser for SQLite](https://github.com/sqlitebrowser/sqlitebrowser) supports direct cell editing and CSV imports. Its interactive grid cannot be timed through a simple TSV command. [sqlite3](https://sqlite.org/cli.html) works well in scripts but lacks a visual grid. We want to make inspection safe and fast in a native Blood window. Test that changing paths clears write access. Measure the SQL pane separately from window painting.

Compare point lookups, 50-row pages and scans with sqlite3. Report median elapsed time and mismatches. Record regressions as well as improvements in [BENCHMARKS.md](BENCHMARKS.md).
