#!/usr/bin/env bash
# Blood builds the fixture, checks identical results and times alternating pairs.
set -euo pipefail
kind=$1
program=$2
version=$3
result=$(mktemp)
trap 'rm -f "$result"' EXIT
blood run bench.blood -- "$program" --bench | tee "$result"
{
  if [[ $kind == desktop ]]; then
    echo '# SQLite query benchmarks'
    echo
    echo 'Each tool reads the same 10,000-row file on the same host within its comparison.'
    echo 'The [Blood benchmark](bench.blood) checks identical, non-empty TSV output.'
    echo 'It alternates execution order and takes the median of 11 pairs after one warm-up pair.'
    echo 'Times include process start, file access and output capture. They exclude window painting.'
    echo 'A smaller time is better. Host load can affect small differences.'
    echo
    echo '## Desktop'
    echo
    echo 'The desktop binary runs the read-only SQL pane. Reproduce with make bench.'
  else
    echo '## WebAssembly'
    echo
    echo 'This includes Node startup, WASM instantiation and file import for every query.'
    echo 'The interactive app reuses its worker. Reproduce with make web.'
    echo
    node --version | sed 's/^/Node /'
  fi
  echo
  echo "Bloody SQLite Browser $version, $(blood --version), sqlite3 $(sqlite3 --version | cut -d' ' -f1)."
  if command -v lscpu >/dev/null; then
    echo "$(uname -smr), $(lscpu | awk -F': *' '/^Model name:/{print $2; exit}'), $(nproc) CPUs."
  else
    echo "$(uname -smr), $(sysctl -n machdep.cpu.brand_string)."
  fi
  echo
  echo "    blood run bench.blood -- $program --bench"
  echo
  echo '| Workload | sqlite3 (ns) | Browser (ns) | Time vs sqlite3 |'
  echo '| --- | ---: | ---: | ---: |'
  awk '
    $1=="point" { label="Find row 7777" }
    $1=="page" { label="Read 50 rows after 5,000" }
    $1=="scan" { label="Sum all amounts" }
    label && $2>0 && $3>0 {
      printf "| %s | %d | %d | %+.1f%% |\n",label,$2,$3,100*($3/$2-1)
      n++; label=""
    }
    END { if (n!=3) exit 1 }
  ' "$result"
  echo
} > "bench-$kind.md"
