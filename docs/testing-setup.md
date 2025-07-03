
# Testing Setup

## Jest Configuration

A Jest már be van konfigurálva a projekthez. A következő scriptek elérhetőek:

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

## Test Types

1. **Unit Tests**: Test individual components and hooks in isolation
2. **Integration Tests**: Test component interactions and data flow
3. **Performance Tests**: Test rendering performance and memory usage

## Coverage Goals

- **Unit Tests**: 90%+ coverage for business logic
- **Integration Tests**: Critical user flows covered
- **Performance Tests**: Render times < 100ms
