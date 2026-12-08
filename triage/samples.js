// Made-up support threads in the shape Porter users paste: kubectl events,
// app logs, alert text and curl output. No real customer data.
export const SAMPLES = [
  {
    id: "oom",
    from: "Priya, API team",
    subject: "worker keeps restarting since this morning",
    text: `app: invoice-worker
Last State:     Terminated
  Reason:       OOMKilled
  Exit Code:    137
Restart Count:  14
Warning  BackOff  2m  kubelet  Back-off restarting failed container`,
  },
  {
    id: "probe",
    from: "Marco, solo founder",
    subject: "deploys fine then dies after a minute??",
    text: `service: web
Warning  Unhealthy  41s (x6 over 2m)  kubelet  Liveness probe failed: Get "http://10.0.3.17:3000/healthz": context deadline exceeded (Client.Timeout exceeded while awaiting headers)
Normal   Killing    41s  kubelet  Container web failed liveness probe, will be restarted`,
  },
  {
    id: "start",
    from: "Dana, platform",
    subject: "no logs at all, app just won't start",
    text: `Error: failed to create containerd task: failed to create shim task: OCI runtime create failed: runc create failed: unable to start container process: exec: "gunicorn": executable file not found in $PATH: unknown
app: billing-api`,
  },
  {
    id: "image",
    from: "Sam, mobile backend",
    subject: "new deploy stuck pending",
    text: `app: push-gateway
Warning  Failed     12s  kubelet  Failed to pull image "123456789.dkr.ecr.us-east-1.amazonaws.com/push-gateway:7f3c2a1": rpc error: code = NotFound desc = failed to pull and unpack image: manifest unknown
Warning  Failed     12s  kubelet  Error: ErrImagePull
Normal   BackOff    1s   kubelet  Back-off pulling image`,
  },
  {
    id: "e503",
    from: "Lee, first deploy",
    subject: "site shows 503 forever",
    text: `$ curl -I https://app.example-startup.com
HTTP/2 503
<html><head><title>503 Service Temporarily Unavailable</title></head>
app: marketing-site  (server logs say: listening on port 8080)`,
  },
  {
    id: "sockets",
    from: "Ana, realtime team",
    subject: "websockets drop every minute",
    text: `app: chat-gateway
2026/12/08 14:02:11 [error] 31#31: *88 upstream timed out (110: Operation timed out) while reading upstream
client: WebSocket connection closed, code 1006
ECONNRESET after ~60s idle`,
  },
];
