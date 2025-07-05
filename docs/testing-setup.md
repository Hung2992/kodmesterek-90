
# Testing Setup

## Jest Configuration

A Jest már be van konfigurálva a projekthez a coverage reporting funkcióval. A következő scriptek elérhetőek:

```json
{
  "scripts": {
    "test": "jest",
    "test:watch": "jest --watch",
    "test:coverage": "jest --coverage",
    "test:integration": "jest --testPathPattern=integration"
  }
}
```

## Test Structure

```
src/
├── components/
│   └── admin/
│       └── pdf-export/
│           ├── __tests__/
│           │   ├── StatusBadge.test.tsx
│           │   ├── ExportHistoryTable.test.tsx
│           │   ├── LiveMetricsCard.test.tsx
│           │   ├── PdfExportSelector.test.tsx
│           │   └── integration/
│           │       ├── PdfExportPanel.integration.test.tsx
│           │       └── PdfExportPanel.performance.test.tsx
│           └── ...
└── hooks/
    └── __tests__/
        ├── useExportSocket.test.ts
        └── useMetrics.test.tsx
```

## Running Tests

- **Unit Tests**: `npm test`
- **Watch Mode**: `npm run test:watch`
- **Coverage Report**: `npm run test:coverage`
- **Integration Tests Only**: `npm run test:integration`

## Coverage Configuration

A Jest automatikusan generál coverage reportokat a következő formátumokban:
- **Text**: Konzolon megjelenő összefoglaló
- **HTML**: `coverage/lcov-report/index.html` - böngészőben megnyitható
- **LCOV**: `coverage/lcov.info` - CI/CD integrációhoz
- **JSON**: `coverage/coverage-final.json` - programmatic használathoz

### Coverage Targets

```javascript
coverageThreshold: {
  global: {
    branches: 80,
    functions: 80,
    lines: 80,
    statements: 80,
  },
}
```

## Codecov Integration

### Setup és Konfiguráció

A projekt Codecov integrációval rendelkezik a következő funkciókkal:

- **Automatikus Coverage Upload**: Minden CI run után
- **PR Status Checks**: Coverage változások vizualizálása
- **Threshold Enforcement**: 80% minimum coverage követelmény
- **Trend Monitoring**: Coverage history tracking

### Codecov Dashboard

A coverage jelentések elérhetőek a [Codecov Dashboard](https://codecov.io/gh/lovable-dev/quantum-mind-ai)-on:

- **Coverage Percentage**: Aktuális és történeti coverage
- **File-level Details**: Részletes fájl-szintű coverage
- **PR Comparisons**: Pull request coverage változások
- **Sunburst Charts**: Vizuális coverage reprezentáció

### CI/CD Integráció

```yaml
- name: Upload coverage to Codecov
  uses: codecov/codecov-action@v4
  with:
    token: ${{ secrets.CODECOV_TOKEN }}
    files: ./coverage/lcov.info
    flags: unittests
    name: codecov-umbrella
    fail_ci_if_error: false
    verbose: true
```

### Quality Gates

A `codecov.yml` konfiguráció:

```yaml
coverage:
  status:
    project:
      default:
        target: 80%
        threshold: 1%
    patch:
      default:
        target: 80%
        threshold: 1%
```

## Test Types

1. **Unit Tests**: Test individual components and hooks in isolation
2. **Integration Tests**: Test component interactions and data flow
3. **Performance Tests**: Test rendering performance and memory usage

## Coverage Goals

- **Unit Tests**: 80%+ coverage for all components and hooks
- **Integration Tests**: Critical user flows covered
- **Performance Tests**: Render times < 100ms
- **Quality Gates**: Automated coverage checks in PRs

## Generating Coverage Reports

A coverage report futtatásához használd:

```bash
npm run test:coverage
```

Ez létrehozza a `coverage/` mappát a következő fájlokkal:
- `lcov-report/index.html` - HTML coverage report
- `lcov.info` - LCOV formátumú report (Codecov-hoz)
- `coverage-final.json` - JSON formátumú report

A HTML reportot megnyithatod böngészőben a részletes coverage megtekintéséhez:

```bash
open coverage/lcov-report/index.html
```

## Coverage Badges

A README-ben látható coverage badge automatikusan frissül Codecov-ból:

```markdown
[![codecov](https://codecov.io/gh/lovable-dev/quantum-mind-ai/branch/main/graph/badge.svg)](https://codecov.io/gh/lovable-dev/quantum-mind-ai)
```

## GitHub Integration

### Repository Setup

1. **GitHub Account kapcsolás**: Automatikus ha publikus repo
2. **Private Repository**: `CODECOV_TOKEN` secret szükséges
3. **PR Comments**: Automatikus coverage összehasonlítás
4. **Status Checks**: Coverage csökkenés blokkolja a merge-t

### Secret Configuration (Private Repos)

Ha privát repository, add hozzá a GitHub Secretet:

1. Menj a GitHub repo Settings → Secrets and variables → Actions
2. Új secret: `CODECOV_TOKEN`
3. Érték: Codecov dashboard-ból másolt token

## Troubleshooting

### Common Issues

- **Coverage Upload Failed**: Ellenőrizd a `CODECOV_TOKEN` secret-et
- **No Coverage Data**: Győződj meg róla, hogy `lcov.info` generálódik
- **Threshold Failed**: Növeld a tesztek számát vagy csökkentsd a threshold-ot

### Debug Commands

```bash
# Coverage fájl ellenőrzése
ls -la coverage/

# Codecov CLI debug
npx codecov --dry-run
```
