# K8s Game Arcade (Tic-Tac-Toe, Memory Match, Snake)

A static games web app served by nginx on Kubernetes, built for the DevOps CIA 3 Kubernetes assessment.

## Project structure
- `web/`        website files (index.html, style.css, app.js, config.js)
- `k8s/`        Kubernetes manifests
  - `deployment-basic.yaml`  Task 1 (plain nginx deployment)
  - `service.yaml`           Task 2 (NodePort 30080)
  - `configmap.yaml`         Task 3 (env vars + config.js)
  - `secret.yaml`            Task 4 (DB_USER, DB_PASSWORD)
  - `deployment.yaml`        final deployment using ConfigMap + Secret
  - `job.yaml`               Task 5 (one-time Job)
  - `cronjob.yaml`           Task 6 (runs every minute)
- `Dockerfile`  optional, to build a custom image
- `run.sh`      one-shot deploy of the whole app (no image build)
- `rename.sh`   `./rename.sh NEWNAME` renames the app in all YAML files

## Setup on Killercoda
```bash
git clone https://github.com/<your-username>/<repo>.git
cd <repo>
chmod +x run.sh rename.sh
# optional, if you renamed the app:
./rename.sh NEWNAME
```

## Task commands

### Task 1: Deployment
```bash
kubectl apply -f k8s/deployment-basic.yaml
kubectl rollout status deployment/games-web
kubectl get deploy,pods -o wide
```

### Task 2: Service
```bash
kubectl apply -f k8s/service.yaml
kubectl get svc games-svc
kubectl get endpoints games-svc
curl http://localhost:30080 | head -5
```

### Task 3: ConfigMap
```bash
kubectl create configmap games-site --from-file=web/index.html --from-file=web/style.css --from-file=web/app.js
kubectl apply -f k8s/configmap.yaml
kubectl apply -f k8s/secret.yaml
kubectl apply -f k8s/deployment.yaml
kubectl rollout status deployment/games-web
POD=$(kubectl get pod -l app=games-web -o jsonpath='{.items[0].metadata.name}')
kubectl exec $POD -- printenv APP_ENV APP_MESSAGE
```

### Task 4: Secret
```bash
kubectl get secret games-secret -o yaml
kubectl get secret games-secret -o jsonpath='{.data.DB_PASSWORD}' | base64 -d; echo
kubectl exec $POD -- printenv DB_USER DB_PASSWORD
```

### Task 5: Job
```bash
kubectl apply -f k8s/job.yaml
kubectl wait --for=condition=complete job/games-onetime-job --timeout=60s
kubectl get job,pods
kubectl logs job/games-onetime-job
```

### Task 6: CronJob
```bash
kubectl apply -f k8s/cronjob.yaml
kubectl get cronjob
# wait ~2 minutes
kubectl get jobs,pods
```

### Task 7: Troubleshooting
```bash
# Fault 1: wrong image tag
kubectl set image deployment/games-web games-web=nginx:9.9.9-bad
kubectl get pods
kubectl describe pod <failing-pod-name> | tail -15
kubectl rollout undo deployment/games-web
kubectl rollout status deployment/games-web

# Fault 2: service selector mismatch
kubectl patch svc games-svc -p '{"spec":{"selector":{"app":"wrong"}}}'
kubectl get endpoints games-svc        # <none>
kubectl patch svc games-svc -p '{"spec":{"selector":{"app":"games-web"}}}'
kubectl get endpoints games-svc
```

### Task 8: Demo
```bash
kubectl get all
kubectl get configmap,secret,cronjob,job
curl http://localhost:30080 | head -10
```
Open port **30080** from the Killercoda Traffic/Ports menu to play the games.

## Quick deploy (all at once)
```bash
./run.sh
```

## Cleanup
```bash
kubectl delete -f k8s/
kubectl delete configmap games-site
```

## Resources explained
| Resource | Purpose |
|---|---|
| Deployment | Runs 2 nginx replicas with self-healing and rollback |
| Service (NodePort 30080) | Stable address, load-balances across pods |
| ConfigMap | Config (env vars, config.js) and website files |
| Secret | DB credentials injected as env vars |
| Job | One-time task |
| CronJob | Task every minute |