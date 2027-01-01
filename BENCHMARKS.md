# SQLite query benchmarks

Desktop beat sqlite3 on 0 of 3 queries. WASM including Node startup beat sqlite3 on 0 of 3.

```mermaid
xychart-beta
    title "Median time in nanoseconds (Lower is better)"
    x-axis [Lookup, Page, Scan]
    y-axis "Time (ns)"
    line "sqlite3" [2289670, 2568744, 3232876]
    line "Desktop" [5426168, 5775844, 6105921]
    line "WASM + Node" [94337138, 95841935, 98767420]
```

## Median elapsed time (Lower is better)

| Query | sqlite3 (ns) | Desktop (ns) | WASM + Node (ns) |
| --- | ---: | ---: | ---: |
| Find row 7777 | 2289670 | 5426168 | 94337138 |
| Read 50 rows after 5,000 | 2568744 | 5775844 | 95841935 |
| Sum all amounts | 3232876 | 6105921 | 98767420 |

One 10,000-row file on one runner. All results matched. Medians use 11 runs after one warm-up. Small differences can reflect host load.

Times include process startup, file access and output. Desktop excludes window painting. WASM includes Node startup and a fresh import. The web app reuses its worker.

- Linux 7.0.0-1020-azure x86_64, AMD EPYC 7763 64-Core Processor, 4 CPUs.
- bloody-sqlite-browser 0.2.0, blood 0.0.30 (#b47e811c, store vintage #0a10e4f8), sqlite3 3.45.1, Node v24.22.3.

Run `make report` on [Ubuntu](README.md) to repeat the [measurements](bench.blood) and [report](report.blood).

[Recorded run](https://github.com/bloody-solutions/bloody-sqlite-browser/actions/runs/53207982967)
