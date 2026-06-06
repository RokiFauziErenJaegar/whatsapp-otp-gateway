@echo off
REM ============================================
REM   Roki WA Server - Launcher
REM   Menambahkan Node.js & Git ke PATH lalu menjalankan server
REM ============================================
title Roki WA Server

set "PATH=C:\Program Files\nodejs;C:\Program Files\Git\cmd;%PATH%"

cd /d "%~dp0"

echo Menjalankan Roki WA Server...
echo Tekan CTRL+C untuk menghentikan.
echo.

node server.js

echo.
echo Server berhenti. Tekan tombol apa saja untuk menutup.
pause >nul
