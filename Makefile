BINARY := bloody-sqlite-browser
VERSION := $(shell awk -F'"' '/^[[:space:]]*version:/ {print $$2}' package.blood)
ARCHIVE := $(BINARY)-$(VERSION)-macos-arm64.tar.gz

.PHONY: version all lock build check lines types test bench ci package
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

check: lines types test build version

# Finish compilation and tests before timing either executable.
bench: check
	blood run bench.blood -- ./$(BINARY) --bench

ci: bench

version: build
	test -n "$(VERSION)"
	test "$$(./$(BINARY) --version)" = "$(BINARY) $(VERSION)"
	@if [ "$$GITHUB_REF_TYPE" = tag ]; then test "$$GITHUB_REF_NAME" = "v$(VERSION)"; fi

package: check
	test "$$(uname -sm)" = "Darwin arm64"
	test "$$(lipo -archs ./$(BINARY))" = arm64
	tar -czf $(ARCHIVE) $(BINARY)

.PHONY: web web-core web-test linux-smoke
web-core:
	cd web && blood pkg lock && blood check && blood test --engine native
	cd web && blood build sqlite_web --target wasm32-unknown-unknown --emit cdylib --opt 2 -o client.wasm

web-test: web-core
	mkdir -p .build
	cd .build && node ../web/package.mjs $(VERSION)
	$(MAKE) -C query
	blood run site/bundle.blood -- .build/Bloody-SQLite.html
	blood run site/verify.blood
	test "$$(sqlite3 .build/copy.db 'PRAGMA integrity_check')" = ok
	npm install --no-save --ignore-scripts --prefix web playwright-core@1.56.1
	cd .build && node ../web/smoke.mjs

web: web-test
	cp .build/Bloody-SQLite.html $(BINARY)-$(VERSION)-web-wasm32.html
	cp web/client.wasm $(BINARY)-$(VERSION)-web-wasm32.wasm
	cp web/package.mjs web/query.mjs
	chmod +x web/query.mjs
	blood run bench.blood -- ./web/query.mjs --bench

linux-smoke:
	xvfb-run -a bash -ec '\
	  "$(APP)" & pid=$$!; trap "kill $$pid || true" EXIT; \
	  win=$$(timeout 30 xdotool search --sync --onlyvisible --name "^Bloody SQLite Browser$$" | head -1); \
	  test -n "$$win"; \
	  for i in {1..60}; do \
	    kill -0 $$pid; \
	    colours=$$(import -window "$$win" -format %k info: || echo 0); \
	    if (( colours > 16 )); then echo "Rendered $$colours colours"; exit 0; fi; \
	    sleep 0.5; \
	  done; exit 1'

.PHONY: compare compare-packages report
report: check web
	$(MAKE) compare

compare:
	cp web/package.mjs web/query.mjs
	chmod +x web/query.mjs
	blood run report.blood

compare-packages:
	mkdir -p .build/desktop
	tar -xzf packages/$(BINARY)-v$(VERSION)-linux-x64.tar.gz -C .build/desktop
	ln -s .build/desktop/$(BINARY) ./$(BINARY)
	cp packages/$(BINARY)-$(VERSION)-web-wasm32.wasm web/client.wasm
	$(MAKE) compare

.PHONY: docs-playground
docs-playground:
	mkdir -p .build
	curl -fsSL --retry 3 --proto '=https' -o .build/released.html https://github.com/bloody-solutions/bloody-sqlite-browser/releases/download/v0.2.0/bloody-sqlite-browser-0.2.0-web-wasm32.html
	echo 'ac1360a49edac642bc3d48c59222bd92e792a55d635bf474a3f56edf9e447c0a  .build/released.html' | sha256sum -c -
	blood run site/play.blood
	blood run site/theme.blood
	$(MAKE) -C query
	blood run site/bundle.blood -- _site/play/index.html
	cp _site/play/index.html .build/Bloody-SQLite.html
	npm install --no-save --ignore-scripts --prefix web playwright-core@1.56.1
	cd .build && node ../web/smoke.mjs
	node web/playground.mjs
