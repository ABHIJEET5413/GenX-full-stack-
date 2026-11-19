$report = @("# GenX host verification", "", "Generated: $(Get-Date -Format o)", "")
try { pnpm verify; $report += "- pnpm verify: PASS" } catch { $report += "- pnpm verify: FAIL" }
$report | Set-Content -Path "docs/VERIFY_REPORT.md"
