- Before starting work, read and follow the [Bloody Solutions guidelines](https://github.com/bloody-solutions/.github/blob/main/AGENTS.md).
- If offline, use `AGENTS.md` from a local clone of `bloody-solutions/.github`.

## Build and test

- Use Blood 0.0.30. See [README.md](README.md) for platform dependencies.
- Run `blood pkg lock` and `blood check` from the repository root.
- Run `blood test --engine native`. Use temporary databases for tests.
- Build with `blood build --release -o ./bloody-sqlite-browser`.
