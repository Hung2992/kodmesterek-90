
#!/usr/bin/env python3
"""
Live Business Metrics Loader for Quantum2025Mind PDF Export
Fetches real-time business metrics from API with intelligent fallback
"""

import json
import os
import requests
from pathlib import Path
from datetime import datetime, timedelta
from typing import Dict, Any, Optional
import time

class LiveMetricsLoader:
    def __init__(self, 
                 api_url="http://localhost:8000/api/metrics",
                 fallback_path="data/business-metrics.json",
                 cache_path="data/.metrics-cache.json"):
        self.api_url = os.getenv("METRICS_API_URL", api_url)
        self.api_key = os.getenv("METRICS_API_KEY", "quantum2025-dev-key")
        self.fallback_path = Path(fallback_path)
        self.cache_path = Path(cache_path)
        self.cache_duration = 300  # 5 minutes
        self.request_timeout = 10  # 10 seconds
        
    def fetch_live_metrics(self, force_fresh=False) -> Optional[Dict[str, Any]]:
        """Fetch metrics from live API"""
        try:
            print(f"🌐 Fetching live metrics from: {self.api_url}")
            
            headers = {
                "Authorization": f"Bearer {self.api_key}",
                "Content-Type": "application/json",
                "User-Agent": "Quantum2025Mind-PDF-Exporter/1.0"
            }
            
            response = requests.get(
                self.api_url,
                headers=headers,
                timeout=self.request_timeout
            )
            
            if response.status_code == 200:
                data = response.json()
                if data.get('success') and 'data' in data:
                    metrics = data['data']
                    metrics['_fetched_at'] = datetime.now().isoformat()
                    metrics['_source'] = 'live_api'
                    
                    # Cache the fresh data
                    self._cache_metrics(metrics)
                    print(f"✅ Live metrics fetched successfully ({len(metrics)} metrics)")
                    return metrics
            
            print(f"⚠️  API returned status {response.status_code}: {response.text}")
            return None
            
        except requests.exceptions.Timeout:
            print("⏰ API request timed out")
            return None
        except requests.exceptions.ConnectionError:
            print("🔌 Could not connect to metrics API")
            return None
        except requests.exceptions.RequestException as e:
            print(f"🌐 API request failed: {e}")
            return None
        except Exception as e:
            print(f"❌ Unexpected error fetching live metrics: {e}")
            return None
    
    def _cache_metrics(self, metrics: Dict[str, Any]):
        """Cache metrics to local file"""
        try:
            self.cache_path.parent.mkdir(exist_ok=True)
            cache_data = {
                'metrics': metrics,
                'cached_at': datetime.now().isoformat(),
                'expires_at': (datetime.now() + timedelta(seconds=self.cache_duration)).isoformat()
            }
            
            with open(self.cache_path, 'w', encoding='utf-8') as f:
                json.dump(cache_data, f, indent=2)
            
            print(f"💾 Metrics cached successfully")
            
        except Exception as e:
            print(f"⚠️  Could not cache metrics: {e}")
    
    def _load_cached_metrics(self) -> Optional[Dict[str, Any]]:
        """Load metrics from cache if still valid"""
        try:
            if not self.cache_path.exists():
                return None
            
            with open(self.cache_path, 'r', encoding='utf-8') as f:
                cache_data = json.load(f)
            
            expires_at = datetime.fromisoformat(cache_data['expires_at'])
            if datetime.now() < expires_at:
                metrics = cache_data['metrics']
                metrics['_source'] = 'cache'
                print(f"📦 Using cached metrics (expires in {(expires_at - datetime.now()).total_seconds():.0f}s)")
                return metrics
            else:
                print("⏰ Cached metrics expired")
                return None
                
        except Exception as e:
            print(f"⚠️  Could not load cached metrics: {e}")
            return None
    
    def _load_fallback_metrics(self) -> Dict[str, Any]:
        """Load fallback metrics from static JSON file"""
        try:
            if not self.fallback_path.exists():
                print(f"⚠️  Fallback file not found: {self.fallback_path}")
                return self._get_emergency_metrics()
            
            with open(self.fallback_path, 'r', encoding='utf-8') as f:
                metrics = json.load(f)
            
            metrics['_source'] = 'fallback'
            metrics['_warning'] = 'Using fallback data - API unavailable'
            print(f"📋 Using fallback metrics ({len(metrics)} metrics)")
            return metrics
            
        except Exception as e:
            print(f"❌ Error loading fallback metrics: {e}")
            return self._get_emergency_metrics()
    
    def _get_emergency_metrics(self) -> Dict[str, Any]:
        """Emergency metrics when all else fails"""
        return {
            "current_valuation": "Data Loading...",
            "user_growth_rate": "Data Loading...",
            "active_users": "Data Loading...",
            "burn_rate": "Data Loading...",
            "runway": "Data Loading...",
            "arr": "Data Loading...",
            "last_updated": datetime.now().isoformat(),
            "_source": "emergency",
            "_error": "All data sources failed"
        }
    
    def load_metrics(self, force_fresh=False) -> Dict[str, Any]:
        """
        Load business metrics with intelligent fallback strategy:
        1. Try live API (if not cached or force_fresh)
        2. Use valid cache
        3. Fall back to static JSON
        4. Emergency fallback
        """
        print("📊 Loading business metrics...")
        
        # Try cached data first (unless forcing fresh)
        if not force_fresh:
            cached_metrics = self._load_cached_metrics()
            if cached_metrics:
                return cached_metrics
        
        # Try live API
        live_metrics = self.fetch_live_metrics(force_fresh)
        if live_metrics:
            return live_metrics
        
        # Try cached data even if expired (better than fallback)
        if force_fresh:
            cached_metrics = self._load_cached_metrics()
            if cached_metrics:
                cached_metrics['_warning'] = 'Using expired cache - API unavailable'
                return cached_metrics
        
        # Fall back to static JSON
        return self._load_fallback_metrics()
    
    def get_metric(self, key: str, default: str = "N/A") -> str:
        """Get specific metric value"""
        metrics = self.load_metrics()
        return str(metrics.get(key, default))
    
    def create_snapshot(self) -> Dict[str, Any]:
        """Create a fresh snapshot for immediate PDF generation"""
        print("📸 Creating metrics snapshot...")
        return self.load_metrics(force_fresh=True)
    
    def validate_api_connection(self) -> bool:
        """Test API connectivity"""
        try:
            health_url = self.api_url.replace('/metrics', '/health')
            response = requests.get(health_url, timeout=5)
            return response.status_code == 200
        except:
            return False

# Global live metrics loader instance
_live_metrics_loader = None

def get_live_metrics_loader() -> LiveMetricsLoader:
    """Get global live metrics loader instance"""
    global _live_metrics_loader
    if _live_metrics_loader is None:
        _live_metrics_loader = LiveMetricsLoader()
    return _live_metrics_loader

def create_live_metrics_helper():
    """Create Jinja2 helper function for template usage with live data"""
    loader = get_live_metrics_loader()
    
    def metrics(key: str, format_type: str = "default", default: str = "N/A") -> str:
        """
        Jinja2 helper function to get live business metrics
        
        Usage in templates:
        {{ metrics('current_valuation') }}
        {{ metrics('active_users', 'number') }}
        {{ metrics('gross_margin', 'percentage') }}
        """
        value = loader.get_metric(key, default)
        
        if format_type == "number" and value != "N/A" and value != "Data Loading...":
            try:
                # Remove currency symbols and commas for formatting
                clean_value = value.replace('$', '').replace(',', '')
                num_value = int(float(clean_value))
                return f"{num_value:,}"
            except ValueError:
                return value
        elif format_type == "percentage" and value != "N/A":
            if not value.endswith('%') and value != "Data Loading...":
                return f"{value}%"
            return value
        
        return value
    
    return metrics

