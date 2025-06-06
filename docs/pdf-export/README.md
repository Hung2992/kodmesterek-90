
# PDF Export System

## Overview

Automated PDF generation system for Quantum2025Mind documentation with professional branding integration.

## Structure

```
docs/pdf-export/
├── templates/           # HTML templates for different PDF types
├── assets/             # Branding assets (logos, CSS)
├── scripts/           # Python export scripts
├── config/            # Configuration files
└── output/            # Generated PDFs (ignored in git)
```

## Usage

### Local Generation
```bash
cd docs/pdf-export
python scripts/exporter.py --type investor
```

### GitHub Actions
PDFs are automatically generated on:
- Main branch pushes
- Release creation
- Manual workflow dispatch

## PDF Types

1. **Investor Pitch Deck** (`investor`)
   - Executive summary and business overview
   - Market opportunity and competitive advantage
   - Financial projections and funding requirements

2. **Technical Whitepaper** (`technical`) [Future]
   - Detailed architecture documentation
   - Security implementations
   - Development standards

3. **Enterprise Sales** (`enterprise`) [Future]
   - Feature comparisons
   - Implementation guides
   - ROI calculations

## Configuration

Edit `config/pdf-config.yaml` to customize:
- Branding elements
- Content sections
- PDF metadata
- Export settings
