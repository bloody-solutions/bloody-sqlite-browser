# SQL pane benchmark

The scan took less time than sqlite3. The lookup and page took longer.

The browser runs the SQL pane's read-only query path with `--bench`. This excludes window creation, interaction and painting.
All queries returned identical, non-empty TSV output.

| Query | sqlite3 (ns) | bloody-sqlite-browser (ns) | Time vs sqlite3 |
| --- | ---: | ---: | ---: |
| Find id 7777 | 1,515,369 | 1,639,821 | 8.2% more |
| Read 50 rows after 5,000 | 1,581,112 | 1,967,002 | 24.4% more |
| Sum all 10,000 amounts | 2,066,127 | 1,869,941 | 9.5% less |

## Method

[Recorded run](https://github.com/bloody-solutions/bloody-sqlite-browser/actions/runs/53175596489/job/164667355402) for [bc7941a](https://github.com/bloody-solutions/bloody-sqlite-browser/commit/bc7941aca383e721efc7767c9870935fe36a3003), version 0.1.0.

- Ubuntu 24.04.5 LTS, Linux 7.0.0-1020-azure x86_64, AMD EPYC 7763, 4 vCPUs.
- Blood 0.0.30 (b47e811c), bundled bsqlite, Clang 19 and sqlite3 3.45.1 (64-bit).
- [The Blood benchmark](bench.blood) uses sqlite3 to create a fresh 10,000-row file. Both tools open it read-only on the same runner.
- Each query has one warm-up pair and 11 measured pairs. The tools alternate which runs first. The table shows each tool's median.
- Timing includes starting a process, opening the file, running SQL and capturing output. It excludes database creation and output checks. Runner load can affect small differences.

## Reproduce

Install the [build dependencies](README.md), Make and sqlite3. Run this from the repository root on Linux.

```sh
BLOOD_CC=/usr/bin/clang-19 make -j"$(nproc)" ci
```

To repeat the measurements with the release build, run the following.

```sh
blood run bench.blood -- ./bloody-sqlite-browser --bench
```
