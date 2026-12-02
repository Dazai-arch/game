#!/bin/bash
# Deploys the whole game app. Run from the games-k8s-app folder.
set -e
kubectl create configmap games-site --from-file=web/index.html --from-file=web/style.css --from-file=web/app.js \
  --dry-run=client -o yaml | kubectl apply -f -
kubectl apply -f k8s/configmap.yaml -f k8s/secret.yaml
kubectl apply -f k8s/deployment.yaml -f k8s/service.yaml
kubectl rollout status deployment/games-web
kubectl get deploy,pods,svc,endpoints
echo "Test: curl http://localhost:30080   (or Killercoda menu > Traffic/Ports > 30080)"
