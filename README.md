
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
> Advanced transaction management system with quantum-resistant security layers, comprehensive export capabilities, enterprise-grade CI/CD pipeline, automated security monitoring, and visual regression testing.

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
- **Visual Testing**: Chromatic for automated visual regression testing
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
- **Visual Regression Testing**: Automated UI consistency validation with Chromatic
- **CI/CD Pipeline**: Automated testing, linting, and deployment
- **Security Monitoring**: Automated vulnerability scanning and dependency updates

## 📸 Visual QA & UI Regression Testing

This project uses [Chromatic](https://www.chromatic.com/) for automated visual regression testing, ensuring UI consistency across all components and preventing visual bugs from reaching production.

### 🔍 Features:
- **Instant Visual Diffs**: Automated comparison on every PR
- **Hosted Preview Environments**: Live component previews for stakeholders
- **UI Integrity Audits**: Component-level visual validation
- **GitHub Actions Integration**: Seamless CI/CD pipeline integration
- **Cross-Browser Testing**: Ensures consistency across different browsers
- **Responsive Design Validation**: Tests components across various screen sizes

### 🚀 Usage:
Chromatic is triggered automatically on every push or pull request to `main`. The workflow:

1. **On PR Creation**: Chromatic captures screenshots of all Storybook stories
2. **Visual Comparison**: Compares new screenshots with baseline images
3. **Review Process**: Flags visual changes for manual review
4. **Approval Flow**: Approve legitimate changes, reject regressions
5. **Baseline Update**: Approved changes become new visual baselines

### 🧪 Access Visual Testing Dashboard:
[Open Chromatic Dashboard](https://www.chromatic.com/builds?appId=YOUR_PROJECT_ID)

> Replace `YOUR_PROJECT_ID` with your actual Chromatic project link after setup.

### 🛠️ Setup Instructions:

1. **Create Chromatic Project**:
   - Visit [Chromatic](https://www.chromatic.com/)
   - Sign in with GitHub
   - Click "Add project" and select this repository
   - Copy the provided `CHROMATIC_PROJECT_TOKEN`

2. **Configure GitHub Secrets**:
   - Navigate to Repository Settings > Secrets and variables > Actions
   - Click "New repository secret"
   - Name: `CHROMATIC_PROJECT_TOKEN`
   - Value: Your Chromatic project token

3. **Workflow Activation**:
   - The workflow is automatically triggered on pushes and PRs
   - Check the Actions tab to monitor visual testing progress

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

# Storybook & Visual Testing
npm run storybook    # Start Storybook development server
npm run build-storybook # Build Storybook for production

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
├── stories/            # Storybook stories for visual testing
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

### Visual Quality Assurance
- **Automated Visual Testing**: Chromatic integration prevents UI regressions
- **Component Documentation**: Comprehensive Storybook documentation
- **Cross-Browser Validation**: Ensures consistent user experience
- **Responsive Design Testing**: Validates layouts across screen sizes
- **Accessibility Auditing**: Automated a11y testing in visual workflows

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
- Visual changes must pass Chromatic review

All contributions must pass CI checks including tests, linting, type checking, security audits, and visual regression testing.

## 📋 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

**Built with ❤️ using [Lovable](https://lovable.dev) - The AI-powered web application builder**
