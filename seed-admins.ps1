#Requires -Version 5.1
# Admin Seeder Script for SmartCourier
# Run this anytime to seed 5 admin users into the system
# Usage: .\seed-admins.ps1
# Or with custom gateway URL: .\seed-admins.ps1 -GatewayUrl "http://localhost:8080"

param(
    [string]$GatewayUrl = "http://localhost:8080"
)

$ErrorActionPreference = "Stop"

$admins = @(
    @{ fullName = "Super Admin"; email = "superadmin@smartcourier.com"; password = "Admin@123"; phoneNumber = "9000000001"; roles = @("ADMIN") },
    @{ fullName = "Operations Admin"; email = "opsadmin@smartcourier.com"; password = "Admin@123"; phoneNumber = "9000000002"; roles = @("ADMIN") },
    @{ fullName = "Logistics Admin"; email = "logistics@smartcourier.com"; password = "Admin@123"; phoneNumber = "9000000003"; roles = @("ADMIN") },
    @{ fullName = "Support Admin"; email = "support@smartcourier.com"; password = "Admin@123"; phoneNumber = "9000000004"; roles = @("ADMIN") },
    @{ fullName = "Finance Admin"; email = "finance@smartcourier.com"; password = "Admin@123"; phoneNumber = "9000000005"; roles = @("ADMIN") }
)

Write-Host "============================================" -ForegroundColor Cyan
Write-Host "   SmartCourier Admin Seeder" -ForegroundColor Cyan
Write-Host "   Gateway: $GatewayUrl" -ForegroundColor Cyan
Write-Host "============================================" -ForegroundColor Cyan
Write-Host ""

$successCount = 0
$failCount = 0

foreach ($admin in $admins) {
    $body = $admin | ConvertTo-Json -Compress
    $email = $admin.email

    try {
        $response = Invoke-RestMethod -Uri "$GatewayUrl/gateway/auth/signup" `
            -Method Post `
            -ContentType "application/json" `
            -Body $body `
            -TimeoutSec 30

        Write-Host "[SUCCESS]" -ForegroundColor Green -NoNewline
        Write-Host " $email -> Admin created (ID: $($response.userId))"
        $successCount++
    }
    catch {
        $statusCode = $_.Exception.Response.StatusCode.value__
        if ($statusCode -eq 409 -or $_.Exception.Message -like "*Conflict*" -or $_.Exception.Message -like "*already*") {
            Write-Host "[EXISTS] " -ForegroundColor Yellow -NoNewline
            Write-Host " $email -> Already exists, skipping"
        }
        else {
            Write-Host "[FAILED] " -ForegroundColor Red -NoNewline
            Write-Host " $email -> $($_.Exception.Message)"
            $failCount++
        }
    }
}

Write-Host ""
Write-Host "============================================" -ForegroundColor Cyan
Write-Host "   Seeding Complete" -ForegroundColor Cyan
Write-Host "   Success: $successCount | Failed: $failCount" -ForegroundColor Cyan
Write-Host "============================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Default admin credentials:" -ForegroundColor Yellow
Write-Host "  Email:    superadmin@smartcourier.com" -ForegroundColor White
Write-Host "  Password: Admin@123" -ForegroundColor White
Write-Host ""
