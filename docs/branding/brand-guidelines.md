
# 🎨 Quantum2025Mind Brand Guidelines

## 🎯 Brand Identity

The Quantum2025Mind brand represents cutting-edge quantum technology, financial innovation, and secure enterprise solutions. Our visual identity reflects trust, innovation, and quantum-ready technology.

## 🎨 Color Palette

### Primary Colors
- **Quantum Blue**: `#3B82F6` - Primary actions, trust, technology
- **Neural Purple**: `#8B5CF6` - AI features, quantum computing
- **Trust Green**: `#10B981` - Security, success, verification

### Secondary Colors
- **Dark Gray**: `#1F2937` - Primary text (light theme)
- **Light Gray**: `#6B7280` - Secondary text (light theme)
- **White**: `#F9FAFB` - Primary text (dark theme)
- **Light Gray Dark**: `#D1D5DB` - Secondary text (dark theme)

### Gradients
```css
/* Primary Quantum Gradient */
background: linear-gradient(135deg, #3B82F6 0%, #8B5CF6 50%, #10B981 100%);

/* Subtle Background Gradient */
background: linear-gradient(135deg, #F8FAFC 0%, #F1F5F9 100%);
```

## 📝 Typography

### Primary Font
- **Inter** - Modern, clean, highly readable
- Fallback: `system-ui, sans-serif`

### Font Weights
- **Light (300)**: Large display text
- **Regular (400)**: Body text, descriptions
- **Medium (500)**: Emphasized content
- **Semibold (600)**: Headings, navigation
- **Bold (700)**: Strong emphasis, alerts

### Font Sizes
```css
/* Headings */
h1: 2.25rem (36px) - Main titles
h2: 1.875rem (30px) - Section headers
h3: 1.5rem (24px) - Subsection headers
h4: 1.25rem (20px) - Component titles

/* Body Text */
body: 1rem (16px) - Standard content
small: 0.875rem (14px) - Secondary info
caption: 0.75rem (12px) - Labels, metadata
```

## 🔤 Logo Usage

### Logo Variants
- **logo-light.svg**: Use on light backgrounds
- **logo-dark.svg**: Use on dark backgrounds
- **favicon.svg**: For browser tabs and bookmarks

### Clear Space
Maintain minimum clear space around the logo equal to the height of the quantum symbol (40px).

### Minimum Size
- **Digital**: 120px width minimum
- **Print**: 1 inch width minimum

### Don'ts
- Don't stretch or distort the logo
- Don't change colors outside brand palette
- Don't place on low-contrast backgrounds
- Don't add effects or shadows

## 🎯 Icon System

### Icon Style
- **Library**: Lucide React icons
- **Style**: Outline style, 24px default size
- **Weight**: 1.5px stroke width
- **Colors**: Use brand colors for accent

### Security Icons
- `Shield` - Security features
- `Lock` - Encryption, privacy
- `CheckCircle` - Verification, success
- `AlertTriangle` - Warnings, attention

### Technical Icons
- `Zap` - Quantum computing
- `CPU` - Processing, algorithms
- `Activity` - Real-time monitoring
- `TrendingUp` - Growth, analytics

## 🎨 UI Components

### Buttons
```css
/* Primary Button */
background: #3B82F6;
color: white;
border-radius: 6px;
padding: 8px 16px;

/* Success Button */
background: #10B981;
color: white;

/* Warning Button */
background: #F59E0B;
color: white;
```

### Cards
```css
/* Standard Card */
background: white;
border: 1px solid #E5E7EB;
border-radius: 8px;
box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);

/* Security Card */
border-left: 4px solid #10B981;

/* Warning Card */
border-left: 4px solid #F59E0B;
```

### Status Indicators
- **Secure**: Green (`#10B981`)
- **Warning**: Yellow (`#F59E0B`)
- **Error**: Red (`#EF4444`)
- **Processing**: Blue (`#3B82F6`)

## 📱 Responsive Design

### Breakpoints
```css
sm: 640px   /* Tablets */
md: 768px   /* Small laptops */
lg: 1024px  /* Desktops */
xl: 1280px  /* Large screens */
2xl: 1536px /* Ultra-wide */
```

### Layout Principles
- **Mobile-first**: Start with mobile design
- **Progressive enhancement**: Add features for larger screens
- **Touch-friendly**: 44px minimum touch targets
- **Readable**: 16px minimum font size on mobile

## ♿ Accessibility

### Color Contrast
- **Normal text**: 4.5:1 minimum ratio
- **Large text**: 3:1 minimum ratio
- **UI components**: 3:1 minimum ratio

### Focus Indicators
```css
/* Focus Ring */
outline: 2px solid #3B82F6;
outline-offset: 2px;
```

### Screen Reader Support
- Use semantic HTML elements
- Provide alt text for images
- Include ARIA labels where needed
- Maintain logical tab order

## 📄 Documentation Style

### Content Structure
1. **Clear headings**: Use hierarchical structure
2. **Concise paragraphs**: Maximum 3-4 sentences
3. **Code examples**: Syntax highlighted, complete
4. **Visual aids**: Screenshots, diagrams, flowcharts

### Voice and Tone
- **Professional**: Enterprise-grade quality
- **Accessible**: Clear, jargon-free explanations
- **Innovative**: Cutting-edge technology focus
- **Trustworthy**: Security and reliability emphasis

## 🚀 Implementation

### File Organization
```
public/branding/
├── logo-light.svg
├── logo-dark.svg
├── favicon.svg
├── icon-192.png
└── icon-512.png
```

### MkDocs Integration
The branding assets are automatically integrated with MkDocs Material theme through the configuration files. No manual updates needed.

### Quality Assurance
- Test logos on various backgrounds
- Verify color contrast ratios
- Validate across different devices
- Check accessibility compliance

---

**Remember**: Consistency is key to building trust and recognition. Always refer to these guidelines when creating new materials or updating existing ones.
