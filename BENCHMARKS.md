# SQLite query benchmarks

Desktop beat sqlite3 on 0 of 3 queries. WASM including Node startup beat sqlite3 on 0 of 3.

```mermaid
xychart-beta
    title "Median time in nanoseconds (Lower is better)"
    x-axis [Lookup, Page, Scan]
    y-axis "Time (ns)"
    line "sqlite3" [2216279, 2376506, 2809538]
    line "Desktop" [4293682, 4936548, 5015225]
    line "WASM + Node" [93922254, 92939635, 95914895]
```

## Median elapsed time (Lower is better)

| Query | sqlite3 (ns) | Desktop (ns) | WASM + Node (ns) |
| --- | ---: | ---: | ---: |
| Find row 7777 | 2216279 | 4293682 | 93922254 |
| Read 50 rows after 5,000 | 2376506 | 4936548 | 92939635 |
| Sum all amounts | 2809538 | 5015225 | 95914895 |

One 10,000-row file on one runner. All results matched. Medians use 11 runs after one warm-up. Small differences can reflect host load.

Times include process startup, file access and output. Desktop excludes window painting. WASM includes Node startup and a fresh import. The web app reuses its worker.

- Linux 7.0.0-1020-azure x86_64, Intel(R) Xeon(R) Platinum 8370C CPU @ 2.80GHz, 4 CPUs.
- bloody-sqlite-browser 0.2.0, blood 0.0.30 (#b47e811c, store vintage #0a10e4f8), sqlite3 3.45.1, Node v24.22.3.

Run `make report` on [Ubuntu](README.md) to repeat the [measurements](bench.blood) and [report](report.blood).

[Recorded run](https://github.com/bloody-solutions/bloody-sqlite-browser/actions/runs/53211353978)
