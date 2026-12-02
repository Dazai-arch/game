# K8s Game Arcade (Tic-Tac-Toe, Memory Match, Snake)

## Structure
- web/        static site (index.html, style.css, app.js, config.js)
- Dockerfile  optional: build your own image
- k8s/        configmap, secret, deployment, service, job, cronjob
- run.sh      one-shot deploy (no image build)
- rename.sh   ./rename.sh NEWNAME renames the app in all YAML files
- STEPS.md    command list for the 8 tasks

## Run on Killercoda (Kubernetes Playground)
1. Upload/extract: `unzip games-k8s-app.zip && cd games-k8s-app`
2. Deploy:          `./run.sh`
3. Verify:          `curl http://localhost:30080`  (browser: Traffic/Ports menu -> 30080)
4. ConfigMap/Secret check:
   `kubectl exec deploy/games-web -- printenv APP_ENV APP_MESSAGE DB_USER DB_PASSWORD`
5. Job:             `kubectl apply -f k8s/job.yaml && kubectl wait --for=condition=complete job/games-onetime-job --timeout=60s && kubectl logs job/games-onetime-job`
6. CronJob:         `kubectl apply -f k8s/cronjob.yaml` ; after 2 min `kubectl get jobs`
7. Troubleshoot:
   `kubectl set image deployment/games-web games-web=nginx:9.9.9-bad`
   `kubectl get pods` -> ImagePullBackOff ; `kubectl describe pod <pod> | tail`
   `kubectl rollout undo deployment/games-web`
   Extra fault: `kubectl patch svc games-svc -p '{"spec":{"selector":{"app":"wrong"}}}'` then `kubectl get endpoints games-svc` (none); fix with app=games-web.

## Optional: custom image (if docker exists)
docker build -t games-web:1.0 . ; then set `image: games-web:1.0` and remove the `site` volume in k8s/deployment.yaml.
