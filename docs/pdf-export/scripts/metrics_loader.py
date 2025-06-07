
#!/usr/bin/env python3
"""
Business Metrics Loader for Quantum2025Mind PDF Export
Loads real-time business metrics from JSON data source
"""

import json
import os
from pathlib import Path
from datetime import datetime
from typing import Dict, Any, Optional

class BusinessMetricsLoader:
    def __init__(self, data_path="data/business-metrics.json"):
        self.data_path = Path(data_path)
        self._metrics_cache = None
        self._cache_timestamp = None
        self.cache_duration = 300  # 5 minutes cache
        
    def load_metrics(self, force_reload=False) -> Dict[str, Any]:
        """Load business metrics from JSON file with caching"""
        current_time = datetime.now()
        
        # Check if we need to reload from cache
        if (not force_reload and 
            self._metrics_cache is not None and 
            self._cache_timestamp is not None and
            (current_time - self._cache_timestamp).total_seconds() < self.cache_duration):
            return self._metrics_cache
        
        try:
            if not self.data_path.exists():
                print(f"⚠️  Warning: Metrics file not found: {self.data_path}")
                return self._get_fallback_metrics()
            
            with open(self.data_path, 'r', encoding='utf-8') as f:
                metrics = json.load(f)
            
            # Cache the loaded metrics
            self._metrics_cache = metrics
            self._cache_timestamp = current_time
            
            print(f"✅ Loaded {len(metrics)} business metrics")
            return metrics
            
        except json.JSONDecodeError as e:
            print(f"❌ Error parsing metrics JSON: {e}")
            return self._get_fallback_metrics()
        except Exception as e:
            print(f"❌ Error loading metrics: {e}")
            return self._get_fallback_metrics()
    
    def get_metric(self, key: str, default: str = "N/A") -> str:
        """Get a specific metric value with fallback"""
        metrics = self.load_metrics()
        return str(metrics.get(key, default))
    
    def get_formatted_metric(self, key: str, format_type: str = "default") -> str:
        """Get metric with specific formatting"""
        value = self.get_metric(key)
        
        if format_type == "currency" and value != "N/A":
            # Already formatted in JSON, return as-is
            return value
        elif format_type == "percentage" and value != "N/A":
            # Ensure percentage formatting
            if not value.endswith('%'):
                return f"{value}%"
            return value
        elif format_type == "number" and value != "N/A":
            # Format large numbers with commas
            try:
                num_value = int(value.replace(',', ''))
                return f"{num_value:,}"
            except ValueError:
                return value
        
        return value
    
    def _get_fallback_metrics(self) -> Dict[str, Any]:
        """Return fallback metrics when loading fails"""
        return {
            "current_valuation": "Data Loading...",
            "user_growth_rate": "Data Loading...",
            "active_users": "Data Loading...",
            "burn_rate": "Data Loading...",
            "runway": "Data Loading...",
            "arr": "Data Loading...",
            "customer_satisfaction": "Data Loading...",
            "churn_rate": "Data Loading...",
            "ltv_cac_ratio": "Data Loading...",
            "gross_margin": "Data Loading...",
            "team_size": "Data Loading...",
            "last_updated": datetime.now().isoformat()
        }
    
    def validate_metrics(self) -> bool:
        """Validate that all required metrics are present"""
        required_metrics = [
            'current_valuation', 'user_growth_rate', 'active_users', 
            'burn_rate', 'runway', 'arr'
        ]
        
        metrics = self.load_metrics()
        missing_metrics = [key for key in required_metrics if key not in metrics]
        
        if missing_metrics:
            print(f"⚠️  Missing required metrics: {missing_metrics}")
            return False
        
        print("✅ All required metrics present")
        return True

# Global metrics loader instance
_metrics_loader = None

def get_metrics_loader() -> BusinessMetricsLoader:
    """Get global metrics loader instance"""
    global _metrics_loader
    if _metrics_loader is None:
        _metrics_loader = BusinessMetricsLoader()
    return _metrics_loader

def create_metrics_helper():
    """Create Jinja2 helper function for template usage"""
    loader = get_metrics_loader()
    
    def metrics(key: str, format_type: str = "default", default: str = "N/A") -> str:
        """
        Jinja2 helper function to get business metrics
        
        Usage in templates:
        {{ metrics('current_valuation') }}
        {{ metrics('active_users', 'number') }}
        {{ metrics('gross_margin', 'percentage') }}
        """
        if format_type == "default":
            return loader.get_metric(key, default)
        else:
            return loader.get_formatted_metric(key, format_type)
    
    return metrics
