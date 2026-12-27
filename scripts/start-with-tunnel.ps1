# Start Next.js dev server with ngrok tunnel
# This script starts your development server and automatically creates a public tunnel

Write-Host "Starting Next.js development server with ngrok tunnel..." -ForegroundColor Green

# Start Next.js dev server in the background
Write-Host "Starting Next.js on port 3000..." -ForegroundColor Cyan
Start-Process npm -ArgumentList "run dev" -NoNewWindow -PassThru -WarningAction SilentlyContinue

# Give the dev server time to start
Start-Sleep -Seconds 3

# Start ngrok tunnel
Write-Host "Starting ngrok tunnel..." -ForegroundColor Cyan
ngrok http 3000 --log=stdout --log-format=json

# If ngrok exits, kill the dev server
Write-Host "Tunnel closed. Stopping dev server..." -ForegroundColor Yellow
Stop-Process -Name "node" -ErrorAction SilentlyContinue
