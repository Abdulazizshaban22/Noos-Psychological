
# Production Hardening Notes
- Point DNS A/AAAA for `nus.example.com` to your server, then start `caddy` for auto-SSL.
- Set secrets in `.env`: JWT_SECRET, TURN_SECRET, POSTGRES_PASSWORD.
- For TURN behind NAT, set `listening-ip` and `external-ip` in `turn/turnserver.conf`.
- Enable USE_ONNX=true and place `services/safety-ml/models/ser.onnx` for SER.
