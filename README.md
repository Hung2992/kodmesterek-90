
# Welcome to your Lovable project

[![CI Pipeline](https://github.com/lovable-dev/quantum-mind-ai/actions/workflows/ci.yml/badge.svg)](https://github.com/lovable-dev/quantum-mind-ai/actions/workflows/ci.yml)
[![Security Audit](https://github.com/lovable-dev/quantum-mind-ai/actions/workflows/security.yml/badge.svg)](https://github.com/lovable-dev/quantum-mind-ai/actions/workflows/security.yml)
[![Chromatic Visual Tests](https://github.com/lovable-dev/quantum-mind-ai/actions/workflows/chromatic.yml/badge.svg)](https://github.com/lovable-dev/quantum-mind-ai/actions/workflows/chromatic.yml)
[![codecov](https://codecov.io/gh/lovable-dev/quantum-mind-ai/branch/main/graph/badge.svg)](https://codecov.io/gh/lovable-dev/quantum-mind-ai)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![TypeScript](https://img.shields.io/badge/%3C%2F%3E-TypeScript-%230074c1.svg)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/-React-61DAFB?logo=react&logoColor=white)](https://reactjs.org/)
[![Vite](https://img.shields.io/badge/-Vite-646CFF?logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/-Tailwind%20CSS-38B2AC?logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)

> **Professional Financial Management & Quantum Security Platform** 
> 
> Advanced transaction management system with quantum-resistant security layers, comprehensive export capabilities, enterprise-grade CI/CD pipeline, automated security monitoring, visual regression testing, and comprehensive test coverage reporting.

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

## 📖 Documentation

### 📚 Core Documentation
- **[📋 Project Overview](docs/overview.md)** - Architecture, features, and business value
- **[🎨 Design System](docs/design-system.md)** - Component guidelines and design tokens
- **[🚀 Deployment Guide](docs/deployment.md)** - CI/CD, hosting, and infrastructure
- **[📸 Visual Testing](docs/visual-testing.md)** - Chromatic integration and quality assurance
- **[🧪 Testing Setup](docs/testing-setup.md)** - Coverage reporting and quality gates
- **[🤝 Contributing](docs/contributing.md)** - Development guidelines and standards

### 🔗 Quick Links
- **[Live Storybook](https://lovable-dev.github.io/quantum-mind-ai/)** - Component documentation
- **[Chromatic Dashboard](https://www.chromatic.com/)** - Visual regression testing
- **[Codecov Dashboard](https://codecov.io/gh/lovable-dev/quantum-mind-ai)** - Test coverage reporting
- **[Security Guidelines](docs/contributing.md#security-guidelines)** - Security best practices
- **[Performance Standards](docs/overview.md#performance-metrics)** - Performance benchmarks

## 🏗️ Tech Stack

- **Frontend**: React 18 + TypeScript + Vite
- **Styling**: Tailwind CSS + shadcn/ui components
- **State Management**: Zustand + TanStack Query
- **Testing**: Jest + React Testing Library + Chromatic
- **CI/CD**: GitHub Actions with automated testing and deployment
- **Quality Assurance**: Codecov integration with 80% coverage target
- **Security**: Automated vulnerability scanning and dependency monitoring

## 🔧 Development Scripts

```bash
# Development
npm run dev          # Start development server
npm run build        # Build for production
npm run preview      # Preview production build

# Testing & Quality
npm run test         # Run unit tests
npm run test:coverage # Run tests with coverage
npm run lint         # ESLint analysis
npm run type-check   # TypeScript validation

# Documentation
npm run storybook    # Start Storybook server
npm run build-storybook # Build Storybook for production
```

## 📊 Quality Metrics

### Test Coverage
- **Target**: 80% minimum coverage across all modules
- **Automated Reporting**: Codecov integration with PR status checks
- **Coverage Types**: Unit tests, integration tests, and performance tests
- **Quality Gates**: Coverage decrease blocks PR merging

### Performance Standards
- **Core Components**: <100ms render times
- **Bundle Size**: Optimized code splitting and lazy loading
- **Lighthouse Scores**: 90+ for performance, accessibility, and SEO

## 🔐 Security & Quality

### Automated Security
- **Daily Security Audits** with vulnerability scanning
- **Dependabot Integration** for automated security updates
- **CodeQL Analysis** for static security analysis
- **Package Integrity Verification** to prevent supply chain attacks

### Visual Quality Assurance
- **Automated Visual Testing** with Chromatic integration
- **Component Documentation** with comprehensive Storybook
- **Cross-Browser Validation** ensuring consistent experience
- **Accessibility Auditing** with WCAG 2.1 AA compliance

### Code Quality
- **Comprehensive Test Coverage** with automated reporting
- **TypeScript Strict Mode** for type safety
- **ESLint Configuration** for code consistency
- **Automated PR Checks** preventing quality regressions

## 🚀 Deployment

**Deploy with Lovable**

Simply open [Lovable](https://lovable.dev/projects/edfd532a-00ee-43e3-b19d-d531fadd468a) and click on Share → Publish.

**Custom Domain**

To connect a domain, navigate to Project > Settings > Domains and click Connect Domain.

Read more: [Setting up a custom domain](https://docs.lovable.dev/tips-tricks/custom-domain#step-by-step-guide)

**Self-Hosting**

The project supports deployment to any static hosting platform. See our [Deployment Guide](docs/deployment.md) for detailed instructions.

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guidelines](docs/contributing.md) for detailed information on:

- Development setup and workflow
- Code quality standards and testing requirements
- Security guidelines and review process
- Documentation standards
- Coverage requirements and quality gates

All contributions must pass our comprehensive CI pipeline including tests, linting, security audits, visual regression testing, and coverage requirements.

## 📋 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

**Built with ❤️ using [Lovable](https://lovable.dev) - The AI-powered web application builder**
