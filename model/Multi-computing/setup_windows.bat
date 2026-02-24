@echo off
REM ============================================================================
REM TSP Industrial RAG - Windows Worker Setup Script
REM Run this as Administrator
REM Master IP: 10.12.100.193
REM ============================================================================

echo.
echo ============================================
echo   TSP Worker Setup (Windows)
echo ============================================
echo.

REM Check if running as admin
net session >nul 2>&1
if %errorLevel% neq 0 (
    echo [ERROR] Please run this script as Administrator!
    echo Right-click and select "Run as administrator"
    pause
    exit /b 1
)

REM ============================================================================
REM Step 1: Install Ollama
REM ============================================================================
echo.
echo [1/5] Installing Ollama...
echo.

if exist "%LOCALAPPDATA%\Ollama\ollama.exe" (
    echo Ollama already installed, skipping...
) else (
    echo Downloading Ollama installer...
    curl -L -o OllamaSetup.exe https://ollama.com/download/OllamaSetup.exe
    if %errorLevel% neq 0 (
        echo [ERROR] Failed to download Ollama. Please install manually from https://ollama.com
        pause
        exit /b 1
    )
    echo Installing Ollama...
    start /wait OllamaSetup.exe /S
    del OllamaSetup.exe
    echo Ollama installed!
)

REM Wait for Ollama service to start
echo Waiting for Ollama service...
timeout /t 5 /nobreak >nul

REM ============================================================================
REM Step 2: Pull required models
REM ============================================================================
echo.
echo [2/5] Pulling AI models (this may take a while)...
echo.

echo Pulling qwen2.5vl:7b (vision model for document extraction)...
ollama pull qwen2.5vl:7b

echo Pulling qwen2.5:7b (text model for chunking)...
ollama pull qwen2.5:7b

REM ============================================================================
REM Step 3: Install Python and pip
REM ============================================================================
echo.
echo [3/6] Checking Python and pip...
echo.

REM Check if Python is installed
python --version >nul 2>&1
if %errorLevel% neq 0 (
    echo Python not found. Installing Python...
    echo.
    echo Downloading Python installer...
    curl -L -o python-installer.exe https://www.python.org/ftp/python/3.11.7/python-3.11.7-amd64.exe
    if %errorLevel% neq 0 (
        echo [ERROR] Failed to download Python. Please install manually from https://python.org
        pause
        exit /b 1
    )
    echo Installing Python (this may take a few minutes)...
    start /wait python-installer.exe /quiet InstallAllUsers=1 PrependPath=1 Include_pip=1
    del python-installer.exe
    echo Python installed!
    
    REM Refresh environment variables
    echo Refreshing environment...
    set "PATH=%PATH%;C:\Program Files\Python311;C:\Program Files\Python311\Scripts"
) else (
    echo Python found!
)

REM Ensure pip is installed and upgraded
echo.
echo Ensuring pip is installed...
python -m ensurepip --upgrade >nul 2>&1
python -m pip install --upgrade pip

REM ============================================================================
REM Step 4: Install Python dependencies
REM ============================================================================
echo.
echo [4/6] Installing Python dependencies...
echo.

REM Download and install from requirements.txt
echo Downloading requirements.txt from master...
curl -o requirements.txt http://%MASTER_IP%:8080/requirements.txt

echo Installing packages from requirements.txt...
python -m pip install -r requirements.txt

REM Fallback: install essential packages if requirements.txt failed
python -m pip install flask requests pymupdf pillow chromadb plotly nbformat

REM ============================================================================
REM Step 5: Download worker_server.py
REM ============================================================================
echo.
echo [5/6] Downloading worker_server.py...
echo.

echo Downloading from master: %MASTER_IP%

curl -o worker_server.py http://%MASTER_IP%:8080/worker_server.py
if %errorLevel% neq 0 (
    echo [WARNING] Could not download from master. 
    echo Make sure master is running: python3 -m http.server 8080
    echo You can manually copy worker_server.py to this folder.
)

REM ============================================================================
REM Step 5: Configure Windows Firewall
REM ============================================================================
echo.
echo [5/5] Configuring Windows Firewall...
echo.

netsh advfirewall firewall delete rule name="TSP Worker Server" >nul 2>&1
netsh advfirewall firewall add rule name="TSP Worker Server" dir=in action=allow protocol=tcp localport=5001
echo Firewall rule added for port 5001

REM ============================================================================
REM Create start script
REM ============================================================================
echo.
echo Creating start_worker.bat...

(
echo @echo off
echo echo Starting TSP Worker Server...
echo echo.
echo echo Press Ctrl+C to stop
echo echo.
echo python worker_server.py
echo pause
) > start_worker.bat

REM ============================================================================
REM Done!
REM ============================================================================
echo.
echo ============================================
echo   Setup Complete!
echo ============================================
echo.
echo To start the worker server:
echo   1. Double-click start_worker.bat
echo   OR
echo   2. Run: python worker_server.py
echo.
echo Worker will be available at:
echo   http://YOUR_IP:5001
echo.
echo Test with:
echo   curl http://localhost:5001/health
echo.
pause
