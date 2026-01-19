#!/bin/bash
URL="http://localhost:8080/health"

echo "--- Testing Rate Limit ---"
for i in {1..7}; do
  echo "Request $i:"
  curl -i -s $URL | grep -E "HTTP/|remainingTime"
  sleep 0.5
done
