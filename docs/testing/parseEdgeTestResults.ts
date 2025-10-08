#!/usr/bin/env node
/**
 * ==============================================================================
 * SECURITY EDGE CASE TEST PARSER v1.0
 * ==============================================================================
 * Author: ZGPT#2992∞ (Horváth Zoltán)
 * Purpose: Parse SQL edge case test output and generate compliance reports
 * 
 * Features:
 * - Parse RAISE NOTICE statements from SQL output
 * - Generate structured JSON results
 * - Create Markdown compliance reports
 * - Exit with appropriate code for CI/CD (0=pass, 1=fail)
 * - Optional: Log results to edge_test_results table
 * 
 * Usage:
 *   ts-node parseEdgeTestResults.ts --input logs/edge-test.log --output reports/
 *   node parseEdgeTestResults.js --input logs/edge-test.log --json results.json
 * ==============================================================================
 */

import * as fs from 'fs';
import * as path from 'path';

interface TestResult {
  test: string;
  status: 'PASS' | 'FAIL' | 'WARNING' | 'INFO';
  details?: string;
}

interface EdgeTestReport {
  timestamp: string;
  totalTests: number;
  passed: number;
  failed: number;
  warnings: number;
  results: TestResult[];
  overallStatus: 'PASS' | 'FAIL';
}

class EdgeTestParser {
  private results: TestResult[] = [];
  
  /**
   * Parse SQL test output and extract test results
   */
  parseOutput(content: string): TestResult[] {
    const lines = content.split('\n');
    const results: TestResult[] = [];
    
    for (const line of lines) {
      // Parse NOTICE lines with test results
      if (line.includes('NOTICE:')) {
        const match = line.match(/NOTICE:\s+(.*?):\s+(✅|❌|⚠️|🟢|🔴)/);
        if (match) {
          const [, testName, statusSymbol] = match;
          const status = this.symbolToStatus(statusSymbol);
          results.push({
            test: testName.trim(),
            status,
            details: line.trim()
          });
        }
      }
      
      // Parse summary lines
      if (line.includes('Overall Status:')) {
        const statusMatch = line.match(/Overall Status:\s+(🟢|🔴)\s+(.+)/);
        if (statusMatch) {
          results.push({
            test: 'Overall Status',
            status: statusMatch[1] === '🟢' ? 'PASS' : 'FAIL',
            details: statusMatch[2].trim()
          });
        }
      }
    }
    
    this.results = results;
    return results;
  }
  
  /**
   * Convert emoji symbols to status strings
   */
  private symbolToStatus(symbol: string): TestResult['status'] {
    switch (symbol) {
      case '✅':
      case '🟢':
        return 'PASS';
      case '❌':
      case '🔴':
        return 'FAIL';
      case '⚠️':
        return 'WARNING';
      default:
        return 'INFO';
    }
  }
  
  /**
   * Generate comprehensive test report
   */
  generateReport(): EdgeTestReport {
    const passed = this.results.filter(r => r.status === 'PASS').length;
    const failed = this.results.filter(r => r.status === 'FAIL').length;
    const warnings = this.results.filter(r => r.status === 'WARNING').length;
    
    return {
      timestamp: new Date().toISOString(),
      totalTests: this.results.length,
      passed,
      failed,
      warnings,
      results: this.results,
      overallStatus: failed > 0 ? 'FAIL' : 'PASS'
    };
  }
  
  /**
   * Export report to JSON
   */
  exportJSON(filePath: string): void {
    const report = this.generateReport();
    fs.writeFileSync(filePath, JSON.stringify(report, null, 2), 'utf-8');
    console.log(`✅ JSON report saved: ${filePath}`);
  }
  
  /**
   * Generate Markdown report from template
   */
  generateMarkdown(templatePath: string, outputPath: string): void {
    const report = this.generateReport();
    
    // Read template
    let template = fs.existsSync(templatePath)
      ? fs.readFileSync(templatePath, 'utf-8')
      : this.getDefaultTemplate();
    
    // Replace placeholders
    const timestamp = new Date().toLocaleString('hu-HU');
    template = template
      .replace(/{{date}}/g, timestamp)
      .replace(/{{total}}/g, report.totalTests.toString())
      .replace(/{{passed}}/g, report.passed.toString())
      .replace(/{{failed}}/g, report.failed.toString())
      .replace(/{{warnings}}/g, report.warnings.toString())
      .replace(/{{overallStatus}}/g, report.overallStatus === 'PASS' ? '🟢 PASS' : '🔴 FAIL');
    
    // Generate detailed results
    const detailedResults = report.results
      .map(r => {
        const emoji = r.status === 'PASS' ? '✅' : r.status === 'FAIL' ? '❌' : '⚠️';
        return `- **${r.test}** → ${emoji} ${r.status}`;
      })
      .join('\n');
    
    template = template.replace(/{{results}}/g, detailedResults);
    
    // Write output
    fs.writeFileSync(outputPath, template, 'utf-8');
    console.log(`✅ Markdown report saved: ${outputPath}`);
  }
  
  /**
   * Default Markdown template
   */
  private getDefaultTemplate(): string {
    return `# 🧪 Edge Case Test Report — {{date}}

**Total tests:** {{total}}  
**Passed:** ✅ {{passed}}  
**Failed:** ❌ {{failed}}  
**Warnings:** ⚠️ {{warnings}}

**Overall Status:** {{overallStatus}}

---

## 📊 Detailed Results

{{results}}

---

*Generated automatically by \`parseEdgeTestResults.ts\`*
`;
  }
  
  /**
   * Log results to Supabase (optional)
   */
  async logToDatabase(connectionString?: string): Promise<void> {
    if (!connectionString) {
      console.log('⚠️ No database connection string provided, skipping DB logging');
      return;
    }
    
    // TODO: Implement Supabase edge_test_results table logging
    console.log('📊 Database logging not yet implemented');
  }
}

/**
 * CLI Entry Point
 */
async function main() {
  const args = process.argv.slice(2);
  const options = {
    input: '',
    output: '',
    json: '',
    template: path.join(__dirname, 'edge-test-report-template.md'),
    db: ''
  };
  
  // Parse arguments
  for (let i = 0; i < args.length; i += 2) {
    const flag = args[i].replace('--', '');
    const value = args[i + 1];
    if (flag in options) {
      (options as any)[flag] = value;
    }
  }
  
  // Validate input
  if (!options.input) {
    console.error('❌ Error: --input flag is required');
    console.log('Usage: ts-node parseEdgeTestResults.ts --input <log-file> [--output <dir>] [--json <file>]');
    process.exit(1);
  }
  
  if (!fs.existsSync(options.input)) {
    console.error(`❌ Error: Input file not found: ${options.input}`);
    process.exit(1);
  }
  
  // Parse test output
  const content = fs.readFileSync(options.input, 'utf-8');
  const parser = new EdgeTestParser();
  parser.parseOutput(content);
  
  const report = parser.generateReport();
  
  // Console summary
  console.log('\n================================================');
  console.log('🧪 EDGE CASE TEST RESULTS');
  console.log('================================================');
  console.log(`Total Tests: ${report.totalTests}`);
  console.log(`✅ Passed: ${report.passed}`);
  console.log(`❌ Failed: ${report.failed}`);
  console.log(`⚠️ Warnings: ${report.warnings}`);
  console.log(`Overall Status: ${report.overallStatus === 'PASS' ? '🟢 PASS' : '🔴 FAIL'}`);
  console.log('================================================\n');
  
  // Export JSON
  if (options.json) {
    parser.exportJSON(options.json);
  }
  
  // Generate Markdown report
  if (options.output) {
    const outputDir = options.output;
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }
    
    const timestamp = new Date().toISOString().replace(/:/g, '-').split('.')[0];
    const markdownPath = path.join(outputDir, `edge-tests-${timestamp}.md`);
    parser.generateMarkdown(options.template, markdownPath);
  }
  
  // Log to database (if configured)
  if (options.db) {
    await parser.logToDatabase(options.db);
  }
  
  // Exit with appropriate code for CI/CD
  process.exit(report.overallStatus === 'PASS' ? 0 : 1);
}

// Run CLI
if (require.main === module) {
  main().catch(err => {
    console.error('❌ Fatal error:', err);
    process.exit(1);
  });
}

export { EdgeTestParser, TestResult, EdgeTestReport };
