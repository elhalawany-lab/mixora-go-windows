@echo off
setlocal
title MixOra Go
cd /d "%~dp0"
set "LOGDIR=%APPDATA%\MixOra Go\logs"
if not exist "%LOGDIR%" mkdir "%LOGDIR%"
set "LOG=%LOGDIR%\launcher.log"
echo [%date% %time%] launcher start, folder=%~dp0 >> "%LOG%"
if not exist "%~dp0app\index.html" goto noapp
set "NODE="
if exist "%~dp0node\node.exe" set "NODE=%~dp0node\node.exe"
if not defined NODE for /f "delims=" %%N in ('where node 2^>nul') do if not defined NODE set "NODE=%%N"
if not defined NODE goto filemode
echo Using Node: %NODE%
echo [%date% %time%] node=%NODE% >> "%LOG%"
"%NODE%" "%~dp0app\server.cjs"
echo [%date% %time%] server exited, code %errorlevel% >> "%LOG%"
echo.
echo MixOra stopped. If this was not expected, send the lines above and this file:
echo %LOG%
echo and: %LOGDIR%\server.log
goto end
:filemode
echo Node.js was not found, so opening MixOra Go directly from the folder.
echo NOTE: in this mode your data is tied to this exact folder location.
echo Do not move or rename this folder. Make a backup from More ^> Backup.
echo [%date% %time%] file mode >> "%LOG%"
start "" "%~dp0app\index.html"
goto end
:noapp
echo.
echo ERROR: the app folder was not found next to this file.
echo Extract the WHOLE zip (right-click, Extract All) first, then run this file from the extracted folder.
echo [%date% %time%] ERROR app folder missing >> "%LOG%"
:end
echo.
pause
