@echo off
chcp 65001 >nul
cd /d "%~dp0"
title Audiobook Player (teste)

rem Abre o Audiobook Player de computador direto desta pasta, sem instalar.
rem 1) Confere o Node.js  2) Instala o que faltar  3) Gera a versao nova  4) Abre o app

node -v >nul 2>&1
if errorlevel 1 (
    echo [ERRO] Node.js nao encontrado. Instale em https://nodejs.org e abra este arquivo de novo.
    pause
    exit /b 1
)

set FALTA=
if not exist "node_modules\electron\dist\electron.exe" set FALTA=1
if not exist "node_modules\vite\dist\node\module-runner.js" set FALTA=1
if not exist "node_modules\qrcode\package.json" set FALTA=1
if defined FALTA (
    echo Instalando as dependencias. Na primeira vez demora alguns minutos...
    call npm install
    if errorlevel 1 (
        echo [ERRO] Nao foi possivel instalar as dependencias. Confira a internet e tente de novo.
        pause
        exit /b 1
    )
)

echo Gerando a versao mais recente...
call npx vite build
if errorlevel 1 (
    echo [ERRO] O build falhou. Veja a mensagem acima.
    pause
    exit /b 1
)

echo Abrindo o Audiobook Player...
call npx electron .
