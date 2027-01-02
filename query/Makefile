.PHONY: all
all:
	blood pkg lock
	blood check
	blood test --engine native
	blood build query_pad --target wasm32-unknown-unknown --emit cdylib --opt 2 -o ../.build/query.wasm
