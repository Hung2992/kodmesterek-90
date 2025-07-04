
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

## Test Types

1. **Unit Tests**: Test individual components and hooks in isolation
2. **Integration Tests**: Test component interactions and data flow
3. **Performance Tests**: Test rendering performance and memory usage

## Coverage Goals

- **Unit Tests**: 80%+ coverage for all components and hooks
- **Integration Tests**: Critical user flows covered
- **Performance Tests**: Render times < 100ms

## Generating Coverage Reports

A coverage report futtatásához használd:

```bash
npm run test:coverage
```

Ez létrehozza a `coverage/` mappát a következő fájlokkal:
- `lcov-report/index.html` - HTML coverage report
- `lcov.info` - LCOV formátumú report
- `coverage-final.json` - JSON formátumú report

A HTML reportot megnyithatod böngészőben a részletes coverage megtekintéséhez:

```bash
open coverage/lcov-report/index.html
```

## Coverage Badges (Opcionális)

Coverage badge generálásához használhatod a `jest-coverage-badges` csomagot:

```bash
npx jest-coverage-badges
```

Ez létrehoz SVG badge-eket a `coverage/` mappában, amelyeket beilleszthetsz a README-be.
