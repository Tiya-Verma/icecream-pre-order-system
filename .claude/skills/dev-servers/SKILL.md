---
name: dev-servers
description: Instructions for running both the Spring Boot backend and React frontend dev servers. Invoke when the user wants to start the application locally.
disable-model-invocation: true
---

# Start Dev Servers

Run each in a **separate terminal tab**:

## Terminal 1 — Backend (Spring Boot)
```bash
cd backend
./mvnw spring-boot:run
```
- API: http://localhost:8080
- Swagger UI: http://localhost:8080/swagger-ui.html
- WebSocket: ws://localhost:8080/ws/orders

## Terminal 2 — Frontend (React + Vite)
```bash
cd frontend
npm run dev
```
- App: http://localhost:5173

## Verify Connection
```bash
curl http://localhost:8080/api/orders
curl http://localhost:8080/api/menu/flavors
```

## Compile Legacy Java (if needed)
```bash
bash compile.sh
java -cp "lib/*:bin" ui.MainGUI
```

## Run Tests
```bash
# Java tests
java -jar lib/junit-platform-console-standalone-1.10.2.jar \
  --class-path "bin:lib/json-20240303.jar" \
  --scan-class-path

# Frontend lint
cd frontend && npm run lint
```
