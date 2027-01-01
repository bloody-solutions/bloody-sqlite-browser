BINARY := bloody-sqlite-browser

.PHONY: all lock build check lines types test bench ci package
all: build

lock:
	blood pkg lock

build: lock
	blood build --release -o ./$(BINARY)

lines:
	@git ls-files -z | xargs -0 awk 'FNR == 101 { print FILENAME " exceeds 100 lines"; bad=1 } END { exit bad }'

types: lock
	blood check

test: lock
	blood test --engine native

check: lines types test build

# Finish compilation and tests before timing either executable.
bench: check
	git rev-parse HEAD
	uname -smr
	@if command -v lscpu >/dev/null; then lscpu | grep -E '^(Model name|CPU\(s\)):'; else sysctl -n machdep.cpu.brand_string; fi
	blood --version
	sqlite3 --version
	blood run bench.blood -- ./$(BINARY) --bench

ci: bench

package: check
	tar -czf $(BINARY)-macos-arm64.tar.gz $(BINARY)
