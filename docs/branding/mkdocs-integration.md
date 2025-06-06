
# 🔗 MkDocs Material Branding Integration

## 🎯 Overview

This guide explains how the Quantum2025Mind branding is integrated with MkDocs Material theme, including automatic theme switching, logo management, and custom styling.

## 🎨 Logo Integration

### Automatic Theme Detection
The MkDocs configuration automatically switches between light and dark logos based on user preference:

```yaml
# mkdocs.yml
theme:
  name: material
  logo: branding/logo-light.svg
  
  palette:
    # Light mode
    - media: "(prefers-color-scheme: light)"
      scheme: default
      primary: blue
      accent: green
      toggle:
        icon: material/brightness-7
        name: Switch to dark mode
        
    # Dark mode  
    - media: "(prefers-color-scheme: dark)"
      scheme: slate
      primary: blue
      accent: green
      toggle:
        icon: material/brightness-4
        name: Switch to light mode

extra_css:
  - stylesheets/brand.css
```

### Favicon Configuration
Multiple favicon sizes for optimal display:

```yaml
# mkdocs.yml
extra:
  favicon: branding/favicon.svg
  
# Additional icons in HTML head
extra_templates:
  - favicon-links.html
```

## 🎨 Custom Styling

### Brand Colors CSS
```css
/* docs/stylesheets/brand.css */
:root {
  /* Quantum2025Mind Brand Colors */
  --quantum-blue: #3B82F6;
  --neural-purple: #8B5CF6;
  --trust-green: #10B981;
  --dark-gray: #1F2937;
  --light-gray: #6B7280;
}

/* Light theme logo */
[data-md-color-scheme="default"] .md-header__button.md-logo img {
  content: url("../branding/logo-light.svg");
}

/* Dark theme logo */
[data-md-color-scheme="slate"] .md-header__button.md-logo img {
  content: url("../branding/logo-dark.svg");
}

/* Custom accent colors */
.md-typeset .admonition.quantum {
  border-color: var(--quantum-blue);
}

.md-typeset .admonition.quantum > .admonition-title {
  background-color: rgba(59, 130, 246, 0.1);
  border-color: var(--quantum-blue);
}

/* Quantum gradient backgrounds */
.quantum-gradient {
  background: linear-gradient(135deg, 
    var(--quantum-blue) 0%, 
    var(--neural-purple) 50%, 
    var(--trust-green) 100%);
}
```

### Typography Enhancements
```css
/* Enhanced typography */
.md-typeset {
  font-family: 'Inter', system-ui, sans-serif;
  line-height: 1.6;
}

.md-typeset h1 {
  font-weight: 700;
  color: var(--dark-gray);
}

.md-typeset h2 {
  font-weight: 600;
  border-bottom: 2px solid var(--quantum-blue);
  padding-bottom: 0.5rem;
}

/* Code blocks */
.md-typeset pre {
  border-left: 4px solid var(--quantum-blue);
}

/* Links */
.md-typeset a {
  color: var(--quantum-blue);
  text-decoration: none;
  border-bottom: 1px solid transparent;
  transition: border-color 0.2s;
}

.md-typeset a:hover {
  border-bottom-color: var(--quantum-blue);
}
```

## 📱 Responsive Design

### Mobile Optimization
```css
/* Mobile header adjustments */
@media screen and (max-width: 768px) {
  .md-header__title {
    font-size: 1rem;
  }
  
  .md-logo img {
    height: 32px;
    width: auto;
  }
}

/* Tablet optimization */
@media screen and (min-width: 769px) and (max-width: 1024px) {
  .md-logo img {
    height: 40px;
    width: auto;
  }
}
```

### Print Styles
```css
/* Print optimization */
@media print {
  .md-header,
  .md-sidebar,
  .md-footer {
    display: none !important;
  }
  
  .md-content {
    margin: 0 !important;
    padding: 0 !important;
  }
  
  .md-logo img {
    content: url("../branding/logo-light.svg");
    height: 60px;
    margin-bottom: 20px;
  }
}
```

## 🔧 Advanced Features

### Custom Admonitions
```yaml
# mkdocs.yml
markdown_extensions:
  - admonition
  - pymdownx.details
  - pymdownx.superfences

extra_css:
  - stylesheets/admonitions.css
```

```css
/* Custom quantum admonition */
.md-typeset .admonition.quantum {
  border-color: var(--quantum-blue);
}

.md-typeset .admonition.quantum > .admonition-title::before {
  content: "⚛️";
  margin-right: 0.5rem;
}

/* Security admonition */
.md-typeset .admonition.security {
  border-color: var(--trust-green);
}

.md-typeset .admonition.security > .admonition-title::before {
  content: "🔒";
  margin-right: 0.5rem;
}
```

### Search Styling
```css
/* Search results styling */
.md-search-result__title {
  color: var(--quantum-blue);
}

.md-search-result__teaser mark {
  background-color: rgba(59, 130, 246, 0.2);
  color: var(--dark-gray);
}

/* Search input */
.md-search__input {
  border: 2px solid var(--quantum-blue);
  border-radius: 6px;
}
```

## 🚀 Deployment Integration

### GitHub Pages Optimization
```yaml
# .github/workflows/docs.yml
- name: Deploy to GitHub Pages
  uses: peaceiris/actions-gh-pages@v3
  with:
    github_token: ${{ secrets.GITHUB_TOKEN }}
    publish_dir: ./site
    cname: docs.quantum2025mind.com
```

### CDN Asset Optimization
```yaml
# mkdocs.yml
extra:
  social:
    - icon: fontawesome/brands/github
      link: https://github.com/lovable-dev/quantum-mind-ai
    - icon: fontawesome/brands/twitter
      link: https://twitter.com/quantum2025mind
      
# Asset optimization
plugins:
  - minify:
      minify_html: true
      minify_css: true
      htmlmin_opts:
        remove_comments: true
```

## 📊 Analytics Integration

### Performance Monitoring
```yaml
# mkdocs.yml
extra:
  analytics:
    provider: google
    property: G-XXXXXXXXXX
    
  # Custom analytics for branding performance
  branding_analytics:
    logo_clicks: true
    theme_switches: true
    mobile_usage: true
```

### A/B Testing Setup
```javascript
// Brand performance tracking
document.addEventListener('DOMContentLoaded', function() {
  // Track logo clicks
  document.querySelector('.md-logo').addEventListener('click', function() {
    gtag('event', 'logo_click', {
      'event_category': 'branding',
      'event_label': 'header_logo'
    });
  });
  
  // Track theme switches
  document.querySelectorAll('[data-md-color-scheme]').forEach(function(toggle) {
    toggle.addEventListener('click', function() {
      gtag('event', 'theme_switch', {
        'event_category': 'branding',
        'event_label': this.getAttribute('data-md-color-scheme')
      });
    });
  });
});
```

## 🔍 Quality Assurance

### Brand Consistency Checklist
- [ ] Logo displays correctly in both themes
- [ ] Color contrast meets WCAG standards
- [ ] Typography renders consistently
- [ ] Mobile responsiveness verified
- [ ] Print styles working properly
- [ ] All brand assets loading correctly

### Testing Commands
```bash
# Local testing
mkdocs serve

# Build verification
mkdocs build --strict

# Link checking
mkdocs build && linkchecker site/

# Accessibility testing
axe-cli site/ --include-tags wcag2a,wcag2aa
```

---

This integration ensures seamless branding across all documentation while maintaining MkDocs Material's excellent user experience and performance characteristics.
