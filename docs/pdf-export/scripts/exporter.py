
#!/usr/bin/env python3
"""
Quantum2025Mind PDF Export Script
Generates professional PDFs from MkDocs documentation with live metrics integration
"""

import os
import sys
import yaml
import argparse
import subprocess
from pathlib import Path
from datetime import datetime
from jinja2 import Template
import markdown
from weasyprint import HTML, CSS
from weasyprint.text.fonts import FontConfiguration

# Import our live metrics loader
from live_metrics_loader import get_live_metrics_loader, create_live_metrics_helper

class PDFExporter:
    def __init__(self, config_path="config/pdf-config.yaml"):
        self.config_path = Path(config_path)
        self.config = self.load_config()
        self.font_config = FontConfiguration()
        self.diagrams_path = Path("assets/diagrams")
        
        # Initialize live metrics loader
        self.metrics_loader = get_live_metrics_loader()
        self.metrics_helper = create_live_metrics_helper()
        
    def load_config(self):
        """Load PDF configuration from YAML file"""
        try:
            with open(self.config_path, 'r', encoding='utf-8') as f:
                return yaml.safe_load(f)
        except FileNotFoundError:
            print(f"❌ Configuration file not found: {self.config_path}")
            sys.exit(1)
        except yaml.YAMLError as e:
            print(f"❌ Error parsing configuration: {e}")
            sys.exit(1)
    
    def load_markdown_content(self, section_path):
        """Load and convert markdown content to HTML"""
        docs_path = Path("../") / f"{section_path}.md"
        
        if not docs_path.exists():
            print(f"⚠️  Warning: Section not found: {docs_path}")
            return f"<p><em>Section {section_path} not found</em></p>"
        
        try:
            with open(docs_path, 'r', encoding='utf-8') as f:
                content = f.read()
            
            # Convert markdown to HTML with extensions
            md = markdown.Markdown(extensions=[
                'toc',
                'codehilite',
                'tables',
                'fenced_code',
                'admonition'
            ])
            
            html_content = md.convert(content)
            return html_content
            
        except Exception as e:
            print(f"❌ Error loading {docs_path}: {e}")
            return f"<p><em>Error loading {section_path}</em></p>"
    
    def get_diagram_svg(self, diagram_name):
        """Get SVG content for a diagram"""
        svg_path = self.diagrams_path / f"{diagram_name}.svg"
        
        if not svg_path.exists():
            print(f"⚠️  Warning: Diagram not found: {svg_path}")
            return f'<div class="diagram-placeholder">Diagram: {diagram_name} (not found)</div>'
        
        try:
            with open(svg_path, 'r', encoding='utf-8') as f:
                svg_content = f.read()
            
            # Wrap SVG in a container for styling
            return f'<div class="diagram-container">{svg_content}</div>'
            
        except Exception as e:
            print(f"❌ Error loading diagram {diagram_name}: {e}")
            return f'<div class="diagram-error">Error loading diagram: {diagram_name}</div>'
    
    def generate_content(self, export_type):
        """Generate complete HTML content for specified export type"""
        export_config = self.config['export_types'][export_type]
        sections = export_config['sections']
        
        content_html = ""
        
        for section in sections:
            print(f"📄 Processing section: {section}")
            section_html = self.load_markdown_content(section)
            content_html += f'<div class="page-break">{section_html}</div>'
        
        return content_html
    
    def render_template(self, export_type, force_fresh_metrics=False):
        """Render HTML template with content, branding, and live metrics"""
        template_path = Path(f"templates/{export_type}-template.html")
        
        if not template_path.exists():
            print(f"❌ Template not found: {template_path}")
            sys.exit(1)
        
        try:
            with open(template_path, 'r', encoding='utf-8') as f:
                template_content = f.read()
            
            template = Template(template_content)
            
            # Generate content
            content = self.generate_content(export_type)
            
            # Load live business metrics
            business_metrics = self.metrics_loader.load_metrics(force_fresh=force_fresh_metrics)
            metrics_source = business_metrics.get('_source', 'unknown')
            print(f"📊 Using {metrics_source} metrics: {list(business_metrics.keys())[:5]}...")
            
            # Show data source info
            if '_warning' in business_metrics:
                print(f"⚠️  {business_metrics['_warning']}")
            
            # Prepare template variables
            export_config = self.config['export_types'][export_type]
            metadata = self.config['metadata']
            branding = self.config['branding']
            
            template_vars = {
                'title': metadata['title'],
                'subtitle': metadata['subtitle'],
                'document_title': export_config['title'],
                'version': metadata['version'],
                'date': datetime.now().strftime('%B %Y'),
                'year': datetime.now().year,
                'contact': metadata['contact'],
                'logo_path': branding['logo']['light'],
                'content': content,
                # Diagram helper function
                'get_diagram': self.get_diagram_svg,
                # Live business metrics helper function
                'metrics': self.metrics_helper,
                # Direct access to metrics for advanced usage
                'business_metrics': business_metrics,
                # Metrics metadata
                'metrics_source': metrics_source,
                'metrics_last_updated': business_metrics.get('last_updated', 'unknown')
            }
            
            rendered_html = template.render(**template_vars)
            return rendered_html
            
        except Exception as e:
            print(f"❌ Error rendering template: {e}")
            sys.exit(1)
    
    def generate_pdf(self, export_type, output_path=None, force_fresh_metrics=False):
        """Generate PDF from rendered HTML template with live metrics"""
        print(f"🚀 Generating {export_type} PDF with live metrics...")
        
        # Render HTML content with live metrics
        html_content = self.render_template(export_type, force_fresh_metrics)
        
        # Prepare output path
        if not output_path:
            export_config = self.config['export_types'][export_type]
            timestamp = datetime.now().strftime('%Y%m%d-%H%M')
            filename = f"{export_config['filename']}-live-{timestamp}.pdf"
            output_path = Path("output") / filename
        
        # Ensure output directory exists
        output_path.parent.mkdir(exist_ok=True)
        
        try:
            # Load CSS
            css_path = Path("assets/brand.css")
            css = CSS(filename=css_path, font_config=self.font_config)
            
            # Generate PDF
            html_doc = HTML(string=html_content, base_url=str(Path.cwd()))
            html_doc.write_pdf(
                target=str(output_path),
                stylesheets=[css],
                font_config=self.font_config
            )
            
            print(f"✅ Live PDF generated successfully: {output_path}")
            return output_path
            
        except Exception as e:
            print(f"❌ Error generating PDF: {e}")
            sys.exit(1)
    
    def validate_dependencies(self):
        """Validate required dependencies and live API connection"""
        try:
            import weasyprint
            import jinja2
            import markdown
            import requests
            print("✅ All PDF dependencies available")
            
            # Check diagrams
            if self.diagrams_path.exists():
                svg_files = list(self.diagrams_path.glob("*.svg"))
                print(f"📊 Found {len(svg_files)} rendered diagrams")
            else:
                print("⚠️  No diagrams directory found (run render_diagrams.py first)")
            
            # Test API connection
            api_connected = self.metrics_loader.validate_api_connection()
            if api_connected:
                print("🌐 Live metrics API: Connected")
            else:
                print("🔌 Live metrics API: Disconnected (will use fallback)")
            
            # Validate metrics loading
            test_metrics = self.metrics_loader.load_metrics()
            source = test_metrics.get('_source', 'unknown')
            print(f"📈 Metrics validation: {source} source active")
            
            return True
        except ImportError as e:
            print(f"❌ Missing dependency: {e}")
            print("📦 Install with: pip install -r requirements.txt")
            return False

def main():
    parser = argparse.ArgumentParser(
        description="Generate professional PDFs with live business metrics"
    )
    parser.add_argument(
        '--type',
        choices=['investor', 'technical', 'enterprise'],
        default='investor',
        help='Type of PDF to generate (default: investor)'
    )
    parser.add_argument(
        '--output',
        help='Output PDF file path'
    )
    parser.add_argument(
        '--config',
        default='config/pdf-config.yaml',
        help='Configuration file path'
    )
    parser.add_argument(
        '--validate',
        action='store_true',
        help='Validate dependencies and API connection'
    )
    parser.add_argument(
        '--fresh',
        action='store_true',
        help='Force fresh metrics from API (bypass cache)'
    )
    parser.add_argument(
        '--snapshot',
        action='store_true',
        help='Create metrics snapshot and generate PDF'
    )
    
    args = parser.parse_args()
    
    print("🚀 Quantum2025Mind Live PDF Exporter")
    print("=" * 50)
    
    # Initialize exporter
    exporter = PDFExporter(args.config)
    
    # Validate dependencies and API
    if not exporter.validate_dependencies():
        sys.exit(1)
    
    if args.validate:
        print("✅ Validation complete")
        return
    
    # Check if export type is configured
    if args.type not in exporter.config['export_types']:
        print(f"❌ Export type '{args.type}' not configured")
        sys.exit(1)
    
    # Create snapshot if requested
    if args.snapshot:
        print("📸 Creating fresh metrics snapshot...")
        snapshot_metrics = exporter.metrics_loader.create_snapshot()
        print(f"✅ Snapshot created with {len(snapshot_metrics)} metrics")
    
    # Generate PDF with live metrics
    output_path = exporter.generate_pdf(
        args.type, 
        args.output, 
        force_fresh_metrics=args.fresh or args.snapshot
    )
    
    print("\n🎉 Live PDF Export Complete!")
    print(f"📁 Output: {output_path}")
    print(f"📊 Size: {output_path.stat().st_size / 1024:.1f} KB")
    print(f"🕒 Generated: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")

if __name__ == "__main__":
    main()

