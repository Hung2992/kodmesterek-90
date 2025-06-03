
# Welcome to your Lovable project

[![CI Pipeline](https://github.com/lovable-dev/quantum-mind-ai/actions/workflows/ci.yml/badge.svg)](https://github.com/lovable-dev/quantum-mind-ai/actions/workflows/ci.yml)
[![Security Audit](https://github.com/lovable-dev/quantum-mind-ai/actions/workflows/security.yml/badge.svg)](https://github.com/lovable-dev/quantum-mind-ai/actions/workflows/security.yml)
[![codecov](https://codecov.io/gh/lovable-dev/quantum-mind-ai/branch/main/graph/badge.svg)](https://codecov.io/gh/lovable-dev/quantum-mind-ai)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![TypeScript](https://img.shields.io/badge/%3C%2F%3E-TypeScript-%230074c1.svg)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/-React-61DAFB?logo=react&logoColor=white)](https://reactjs.org/)
[![Vite](https://img.shields.io/badge/-Vite-646CFF?logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/-Tailwind%20CSS-38B2AC?logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)

> **Professional Financial Management & Quantum Security Platform** 
> 
> Advanced transaction management system with quantum-resistant security layers, comprehensive export capabilities, enterprise-grade CI/CD pipeline, and automated security monitoring.

## 🚀 Quick Start

**Use Lovable**

Simply visit the [Lovable Project](https://lovable.dev/projects/edfd532a-00ee-43e3-b19d-d531fadd468a) and start prompting.

Changes made via Lovable will be committed automatically to this repo.

**Local Development**

If you want to work locally using your own IDE, you can clone this repo and push changes. Pushed changes will also be reflected in Lovable.

The only requirement is having Node.js & npm installed - [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating)

Follow these steps:

```sh
# Step 1: Clone the repository using the project's Git URL.
git clone <YOUR_GIT_URL>

# Step 2: Navigate to the project directory.
cd <YOUR_PROJECT_NAME>

# Step 3: Install the necessary dependencies.
npm i

# Step 4: Start the development server with auto-reloading and an instant preview.
npm run dev
```

## 🏗️ Tech Stack

This project is built with modern, enterprise-grade technologies:

- **Frontend Framework**: React 18 with TypeScript
- **Build Tool**: Vite for lightning-fast development
- **Styling**: Tailwind CSS + shadcn/ui components
- **State Management**: Zustand for efficient state handling
- **Data Fetching**: TanStack Query for server state management
- **Charts & Visualization**: Recharts for financial data visualization
- **Export Capabilities**: Advanced CSV/JSON/XLSX export utilities
- **Testing**: Jest + React Testing Library
- **CI/CD**: GitHub Actions with automated testing and deployment
- **Security**: Automated vulnerability scanning, dependency monitoring, and CodeQL analysis

## 📊 Key Features

### Financial Management
- **Advanced Transaction Processing**: Multi-currency support with real-time conversion
- **Comprehensive Export System**: CSV, JSON, and Excel export with Hungarian localization
- **Data Visualization**: Interactive charts and financial forecasting
- **Enterprise Security**: Multi-layer authentication and quantum-resistant encryption

### Export Capabilities
- **Excel-Compatible CSV**: UTF-8 BOM encoding for proper international character support
- **JSON Export**: Structured data export with full transaction metadata
- **XLSX Export**: Native Excel format with advanced formatting and currency handling
- **Batch Processing**: Efficient handling of large transaction datasets

### Development Excellence
- **Type Safety**: Full TypeScript implementation with strict type checking
- **Modular Architecture**: Clean separation of concerns with utility-based exports
- **Test Coverage**: Comprehensive unit and integration testing
- **CI/CD Pipeline**: Automated testing, linting, and deployment
- **Security Monitoring**: Automated vulnerability scanning and dependency updates

## 🔧 Development Scripts

```bash
# Development
npm run dev          # Start development server
npm run build        # Build for production
npm run preview      # Preview production build

# Testing
npm run test         # Run unit tests
npm run test:coverage # Run tests with coverage report
npm run test:watch   # Run tests in watch mode

# Code Quality
npm run lint         # ESLint code analysis
npm run type-check   # TypeScript type checking

# Security
npm audit            # Check for vulnerabilities
npm audit fix        # Auto-fix vulnerabilities
npm audit signatures # Verify package signatures
```

## 📁 Project Structure

```
src/
├── components/          # React components
│   ├── admin/          # Admin dashboard components
│   ├── ui/             # Reusable UI components (shadcn/ui)
│   └── docs/           # Documentation components
├── utils/              # Utility functions
│   └── export/         # Export functionality modules
├── types/              # TypeScript type definitions
├── hooks/              # Custom React hooks
└── styles/             # Styling and theme configuration
```

## 🚀 Deployment

**Deploy with Lovable**

Simply open [Lovable](https://lovable.dev/projects/edfd532a-00ee-43e3-b19d-d531fadd468a) and click on Share → Publish.

**Custom Domain**

To connect a domain, navigate to Project > Settings > Domains and click Connect Domain.

Read more here: [Setting up a custom domain](https://docs.lovable.dev/tips-tricks/custom-domain#step-by-step-guide)

## 🔐 Security & Quality Assurance

### Automated Security Monitoring
- **Daily Security Audits**: Automated vulnerability scanning of all dependencies
- **Dependabot Integration**: Automatic security patches and dependency updates
- **CodeQL Analysis**: Static code analysis for security vulnerabilities
- **Package Signature Verification**: Ensures integrity of installed packages
- **Lockfile Integrity Checks**: Prevents supply chain attacks

### Development Security
- **Automated Testing**: Every commit triggers comprehensive test suites
- **Code Coverage**: Minimum 80% coverage requirement for core modules
- **Security Auditing**: Automated dependency vulnerability scanning
- **Type Safety**: Strict TypeScript configuration prevents runtime errors
- **Branch Protection**: Main branch protected with required CI checks

### Security Policies
- **Vulnerability Response**: Security issues are addressed within 24 hours
- **Dependency Updates**: Critical security updates are auto-merged
- **Audit Trail**: All security events are logged and monitored
- **Compliance**: Follows OWASP security guidelines

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Security Guidelines for Contributors
- Run `npm audit` before submitting PRs
- Follow secure coding practices
- Report security vulnerabilities responsibly
- Ensure all tests pass including security checks

All contributions must pass CI checks including tests, linting, type checking, and security audits.

## 📋 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

**Built with ❤️ using [Lovable](https://lovable.dev) - The AI-powered web application builder**
