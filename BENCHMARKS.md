# SQLite query benchmarks

Desktop beat sqlite3 on 0 of 3 queries. WASM including Node startup beat sqlite3 on 0 of 3.

```mermaid
xychart-beta
    title "Median time in nanoseconds (Lower is better)"
    x-axis [Lookup, Page, Scan]
    y-axis "Time (ns)"
    line "sqlite3" [1530459, 1576102, 2174260]
    line "Desktop" [3304604, 3520733, 3586694]
    line "WASM + Node" [69355448, 65629312, 72857339]
```

## Median elapsed time (Lower is better)

| Query | sqlite3 (ns) | Desktop (ns) | WASM + Node (ns) |
| --- | ---: | ---: | ---: |
| Find row 7777 | 1530459 | 3304604 | 69355448 |
| Read 50 rows after 5,000 | 1576102 | 3520733 | 65629312 |
| Sum all amounts | 2174260 | 3586694 | 72857339 |

One 10,000-row file on one runner. All results matched. Medians use 11 runs after one warm-up. Small differences can reflect host load.

Times include process startup, file access and output. Desktop excludes window painting. WASM includes Node startup and a fresh import. The web app reuses its worker.

- Linux 7.0.0-1018-aws x86_64, Intel(R) Xeon(R) 6975P-C, 4 CPUs.
- bloody-sqlite-browser 0.2.0, blood 0.0.30 (#b47e811c, store vintage #0a10e4f8), sqlite3 3.45.1, Node v24.22.3.

Run `make report` on [Ubuntu](README.md) to repeat the [measurements](bench.blood) and [report](report.blood).

[Recorded run](https://github.com/bloody-solutions/bloody-sqlite-browser/actions/runs/53228514687)
