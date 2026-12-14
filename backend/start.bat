@echo off
setlocal
cd /d "%~dp0"
curl.exe --silent --fail --output NUL http://127.0.0.1:8000/openapi.json
if not errorlevel 1 (
    echo ARK Breeding Tool: servidor ja esta rodando em http://127.0.0.1:8000
    exit /b 0
)
set DISABLE_SQLALCHEMY_CEXT=1
"%~dp0.venv\Scripts\python.exe" -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
