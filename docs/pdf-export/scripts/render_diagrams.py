
#!/usr/bin/env python3
"""
Quantum2025Mind Diagram Renderer
Converts Mermaid.js diagrams to SVG format for PDF integration
"""

import os
import sys
import hashlib
import subprocess
import json
from pathlib import Path
from datetime import datetime

class DiagramRenderer:
    def __init__(self, diagrams_dir="../../diagrams", output_dir="assets/diagrams"):
        self.diagrams_dir = Path(diagrams_dir)
        self.output_dir = Path(output_dir)
        self.cache_file = self.output_dir / ".diagram_cache.json"
        
        # Ensure output directory exists
        self.output_dir.mkdir(exist_ok=True)
        
        # Load cache
        self.cache = self.load_cache()
    
    def load_cache(self):
        """Load diagram rendering cache"""
        if self.cache_file.exists():
            try:
                with open(self.cache_file, 'r') as f:
                    return json.load(f)
            except:
                return {}
        return {}
    
    def save_cache(self):
        """Save diagram rendering cache"""
        with open(self.cache_file, 'w') as f:
            json.dump(self.cache, f, indent=2)
    
    def get_file_hash(self, file_path):
        """Get MD5 hash of file content"""
        with open(file_path, 'rb') as f:
            return hashlib.md5(f.read()).hexdigest()
    
    def check_mmdc_installed(self):
        """Check if Mermaid CLI is installed"""
        try:
            result = subprocess.run(['mmdc', '--version'], 
                                  capture_output=True, text=True)
            if result.returncode == 0:
                print(f"✅ Mermaid CLI found: {result.stdout.strip()}")
                return True
        except FileNotFoundError:
            pass
        
        print("❌ Mermaid CLI (mmdc) not found")
        print("📦 Install with: npm install -g @mermaid-js/mermaid-cli")
        print("🔗 Or use Docker: docker pull minlag/mermaid-cli")
        return False
    
    def render_diagram(self, mmd_file, force=False):
        """Render a single Mermaid diagram to SVG"""
        mmd_path = self.diagrams_dir / mmd_file
        if not mmd_path.exists():
            print(f"⚠️  Mermaid file not found: {mmd_path}")
            return False
        
        # Calculate file hash
        current_hash = self.get_file_hash(mmd_path)
        cache_key = str(mmd_file)
        
        # Check if rendering is needed
        if not force and cache_key in self.cache:
            if self.cache[cache_key].get('hash') == current_hash:
                print(f"⏭️  Skipping {mmd_file} (unchanged)")
                return True
        
        # Generate output SVG path
        svg_file = mmd_path.stem + '.svg'
        svg_path = self.output_dir / svg_file
        
        print(f"🎨 Rendering {mmd_file} → {svg_file}")
        
        try:
            # Render using Mermaid CLI
            cmd = [
                'mmdc',
                '-i', str(mmd_path),
                '-o', str(svg_path),
                '--theme', 'default',
                '--backgroundColor', 'transparent',
                '--configFile', 'config/mermaid-config.json'
            ]
            
            result = subprocess.run(cmd, capture_output=True, text=True)
            
            if result.returncode == 0:
                print(f"✅ Successfully rendered {svg_file}")
                
                # Update cache
                self.cache[cache_key] = {
                    'hash': current_hash,
                    'rendered_at': datetime.now().isoformat(),
                    'svg_file': svg_file
                }
                return True
            else:
                print(f"❌ Error rendering {mmd_file}:")
                print(f"   {result.stderr}")
                return False
                
        except Exception as e:
            print(f"❌ Exception rendering {mmd_file}: {e}")
            return False
    
    def render_all(self, force=False):
        """Render all Mermaid diagrams"""
        if not self.check_mmdc_installed():
            return False
        
        if not self.diagrams_dir.exists():
            print(f"❌ Diagrams directory not found: {self.diagrams_dir}")
            return False
        
        mmd_files = list(self.diagrams_dir.glob("*.mmd"))
        if not mmd_files:
            print(f"⚠️  No .mmd files found in {self.diagrams_dir}")
            return True
        
        print(f"🚀 Found {len(mmd_files)} Mermaid diagrams to process")
        
        success_count = 0
        for mmd_file in mmd_files:
            if self.render_diagram(mmd_file.name, force):
                success_count += 1
        
        # Save cache
        self.save_cache()
        
        print(f"\n📊 Rendering Summary:")
        print(f"   ✅ Successfully rendered: {success_count}/{len(mmd_files)}")
        print(f"   📁 Output directory: {self.output_dir}")
        
        return success_count == len(mmd_files)
    
    def list_diagrams(self):
        """List available diagrams and their status"""
        print("📋 Available Diagrams:")
        print("=" * 50)
        
        if not self.diagrams_dir.exists():
            print(f"❌ Diagrams directory not found: {self.diagrams_dir}")
            return
        
        for mmd_file in self.diagrams_dir.glob("*.mmd"):
            svg_file = self.output_dir / f"{mmd_file.stem}.svg"
            cache_key = mmd_file.name
            
            status = "❓ Unknown"
            if svg_file.exists():
                if cache_key in self.cache:
                    rendered_at = self.cache[cache_key].get('rendered_at', 'Unknown')
                    status = f"✅ Rendered ({rendered_at[:10]})"
                else:
                    status = "⚠️  Rendered (no cache)"
            else:
                status = "❌ Not rendered"
            
            print(f"   {mmd_file.name:25} → {status}")

def main():
    import argparse
    
    parser = argparse.ArgumentParser(
        description="Render Mermaid diagrams for Quantum2025Mind PDFs"
    )
    parser.add_argument(
        '--force', '-f',
        action='store_true',
        help='Force re-render all diagrams (ignore cache)'
    )
    parser.add_argument(
        '--list', '-l',
        action='store_true',
        help='List available diagrams and their status'
    )
    parser.add_argument(
        '--validate',
        action='store_true',
        help='Validate dependencies and configuration'
    )
    
    args = parser.parse_args()
    
    print("🎨 Quantum2025Mind Diagram Renderer")
    print("=" * 50)
    
    renderer = DiagramRenderer()
    
    if args.validate:
        print("🔍 Validating dependencies...")
        if renderer.check_mmdc_installed():
            print("✅ All dependencies available")
        else:
            sys.exit(1)
        return
    
    if args.list:
        renderer.list_diagrams()
        return
    
    # Render all diagrams
    if renderer.render_all(force=args.force):
        print("\n🎉 All diagrams rendered successfully!")
    else:
        print("\n❌ Some diagrams failed to render")
        sys.exit(1)

if __name__ == "__main__":
    main()
