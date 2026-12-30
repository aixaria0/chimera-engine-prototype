# CHIMERA Engine Prototype

A React and TypeScript research dashboard combining quantum simulation, market-model visualizations, and system diagnostics. It preserves an early CHIMERA interface for exploring how these research modules fit together.

**Source preview:** [sunaria.si/chimera-engine-prototype](https://sunaria.si/chimera-engine-prototype/)

## Explore the prototype

- **Quantum simulation:** circuit and state-related views, decoherence, fidelity and entropy visualizations.
- **Market research:** portfolio, risk, backtesting and price-prediction interface components.
- **Diagnostics:** performance, event and system-monitoring panels.
- **Research interface:** chat, tutorial and command palette modules.

## Repository map

| Path | Role |
| --- | --- |
| `src/modules/` | Application pages |
| `src/components/` | Visualizations and interface panels |
| `src/lib/quantumCore.ts` | Quantum-related computation |
| `src/test/quantumCore.test.ts` | Quantum core tests |
| `package.json`, lockfiles | Build and dependency manifests |

## Development and validation

The package defines:

- `npm run lint` — TypeScript check.
- `npm test` — Vitest suite.
- `npm run build` — Vite production build.
- `npm run preview` — local preview of a build.

Use an isolated checkout, install dependencies from the reviewed lockfile, and check integration requirements before starting the development server. This prototype is version 0.0.0 in its package manifest. Its research views do not establish live-market performance or quantum-hardware measurements.

## Source verification and Pages

The [source-validation workflow](.github/workflows/static.yml) checks that the tracked source manifest matches the committed bytes. GitHub Pages publishes separately from the main branch root. [Source validation](https://github.com/aixaria0/chimera-engine-prototype/actions/runs/52852604832) and the [Pages deployment](https://github.com/aixaria0/chimera-engine-prototype/actions/runs/52852602952) both succeeded at commit `b3229a7d513f277cc91aa1e96e5ca986508961db`. The public HTTPS source preview returned HTTP 200. These checks establish tracked source integrity and hosting availability; they do not substitute for a compiled application build or browser-interaction test.

See [CONTRIBUTING.md](CONTRIBUTING.md) for the contribution guide. Consult the applicable repository licensing terms before redistribution.
