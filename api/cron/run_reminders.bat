@echo off
set WAMP_DIR=C:\wamp64
set PHP_EXE=
for /d %%D in ("%WAMP_DIR%\bin\php\php*") do set PHP_EXE=%%D\php.exe
if "%PHP_EXE%"=="" (
  echo Could not find PHP under %WAMP_DIR%\bin\php
  exit /b 1
)
"%PHP_EXE%" "%~dp0deadline_reminders.php"
