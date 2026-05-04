#!/usr/bin/env bash
# Admin Seeder Script for SmartCourier
# Run this anytime to seed 5 admin users into the system
# Usage: ./seed-admins.sh
# Or with custom gateway URL: GATEWAY_URL=http://localhost:8080 ./seed-admins.sh

set -e

GATEWAY_URL="${GATEWAY_URL:-http://localhost:8080}"

echo "============================================"
echo "   SmartCourier Admin Seeder"
echo "   Gateway: $GATEWAY_URL"
echo "============================================"
echo ""

success_count=0
fail_count=0

seed_admin() {
    local full_name="$1"
    local email="$2"
    local password="$3"
    local phone="$4"

    local body=$(cat <<EOF
{
  "fullName": "$full_name",
  "email": "$email",
  "password": "$password",
  "phoneNumber": "$phone",
  "roles": ["ADMIN"]
}
EOF
)

    local http_code
    http_code=$(curl -s -o /tmp/seed_response.json -w "%{http_code}" \
        -X POST "$GATEWAY_URL/gateway/auth/signup" \
        -H "Content-Type: application/json" \
        -d "$body" 2>/dev/null || echo "000")

    if [ "$http_code" = "201" ]; then
        local user_id
        user_id=$(grep -o '"userId":[0-9]*' /tmp/seed_response.json | cut -d: -f2)
        echo "[SUCCESS] $email -> Admin created (ID: $user_id)"
        success_count=$((success_count + 1))
    elif [ "$http_code" = "409" ] || [ "$http_code" = "500" ]; then
        echo "[EXISTS]  $email -> Already exists, skipping"
    else
        echo "[FAILED]  $email -> HTTP $http_code"
        fail_count=$((fail_count + 1))
    fi
}

seed_admin "Super Admin"       "superadmin@smartcourier.com"   "Admin@123" "9000000001"
seed_admin "Operations Admin"  "opsadmin@smartcourier.com"     "Admin@123" "9000000002"
seed_admin "Logistics Admin"   "logistics@smartcourier.com"    "Admin@123" "9000000003"
seed_admin "Support Admin"     "support@smartcourier.com"      "Admin@123" "9000000004"
seed_admin "Finance Admin"     "finance@smartcourier.com"      "Admin@123" "9000000005"

echo ""
echo "============================================"
echo "   Seeding Complete"
echo "   Success: $success_count | Failed: $fail_count"
echo "============================================"
echo ""
echo "Default admin credentials:"
echo "  Email:    superadmin@smartcourier.com"
echo "  Password: Admin@123"
echo ""
