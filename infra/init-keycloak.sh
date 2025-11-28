#!/bin/sh
# Wait for Keycloak to be ready

echo "Waiting for Keycloak to start..."
until curl -s http://localhost:8080/health/ready; do
  printf '.'
  sleep 5
done

echo "Keycloak is ready!"
