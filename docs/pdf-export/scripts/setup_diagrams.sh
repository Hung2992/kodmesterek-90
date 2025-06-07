
#!/bin/bash

# Quantum2025Mind Diagram Environment Setup
# Installs Mermaid CLI and validates the environment

echo "🎨 Setting up Quantum2025Mind Diagram Environment"
echo "================================================"

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js not found. Please install Node.js first."
    echo "🔗 Download from: https://nodejs.org/"
    exit 1
fi

echo "✅ Node.js found: $(node --version)"

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo "❌ npm not found. Please install npm first."
    exit 1
fi

echo "✅ npm found: $(npm --version)"

# Install Mermaid CLI globally
echo "📦 Installing Mermaid CLI..."
npm install -g @mermaid-js/mermaid-cli

# Verify installation
if command -v mmdc &> /dev/null; then
    echo "✅ Mermaid CLI installed successfully: $(mmdc --version)"
else
    echo "❌ Mermaid CLI installation failed"
    exit 1
fi

# Test rendering
echo "🧪 Testing diagram rendering..."
cd "$(dirname "$0")/.."
python scripts/render_diagrams.py --validate

if [ $? -eq 0 ]; then
    echo "🎉 Diagram environment setup complete!"
    echo ""
    echo "📋 Next steps:"
    echo "   1. Add .mmd files to docs/diagrams/"
    echo "   2. Run: python scripts/render_diagrams.py"
    echo "   3. Generate PDFs: python scripts/exporter.py --type investor"
else
    echo "❌ Setup validation failed"
    exit 1
fi
