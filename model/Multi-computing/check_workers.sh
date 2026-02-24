#!/bin/bash
# Check workers status
# Usage: ./check_workers.sh

echo ""
echo "🔍 WORKER STATUS CHECK"
echo "======================"
echo ""

WORKERS=("10.12.100.15" "10.12.100.224" "10.42.0.195" "10.12.100.88")
ONLINE=0
TOTAL=${#WORKERS[@]}

for ip in "${WORKERS[@]}"; do
    result=$(curl -s --connect-timeout 3 "http://$ip:5001/health" 2>/dev/null)
    
    if [ -n "$result" ]; then
        hostname=$(echo "$result" | grep -o '"hostname":"[^"]*"' | cut -d'"' -f4)
        busy=$(echo "$result" | grep -o '"busy":[^,}]*' | cut -d':' -f2)
        tasks=$(echo "$result" | grep -o '"tasks_completed":[^,}]*' | cut -d':' -f2)
        
        if [ "$busy" == "true" ]; then
            status="🟡 BUSY"
        else
            status="🟢 IDLE"
        fi
        
        echo "  $ip ($hostname): $status | Tasks: $tasks"
        ((ONLINE++))
    else
        echo "  $ip: 🔴 OFFLINE"
    fi
done

echo ""
echo "======================"
echo "📊 $ONLINE/$TOTAL workers online"
echo ""
