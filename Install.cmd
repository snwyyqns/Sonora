@echo off
setlocal EnableExtensions DisableDelayedExpansion
title Sonora - Spicetify theme
echo Sonora 1.2 for Spotify Desktop
echo This changes your active Spicetify theme and restarts Spotify.
echo.
where spicetify.exe >nul 2>nul
if errorlevel 1 goto missing
for %%F in (color.ini user.css theme.js) do if not exist "%~dp0%%F" goto incomplete
set "CFG="
for /f "delims=" %%A in ('spicetify.exe -c') do if exist "%%A" set "CFG=%%A"
if not defined CFG goto nocfg
for %%A in ("%CFG%") do set "BASE=%%~dpA"
set "DEST=%BASE%Themes\Sonora"
set "SAVE=%BASE%Sonora-backup-%RANDOM%-%RANDOM%"
if exist "%SAVE%" goto backupfailed
mkdir "%SAVE%" || goto backupfailed
copy /y "%CFG%" "%SAVE%\" >nul || goto backupfailed
if exist "%DEST%\" (
  xcopy "%DEST%\*" "%SAVE%\Sonora\" /I /E /H /Y /Q >nul
  if errorlevel 2 goto backupfailed
)
echo Saved your previous configuration in
echo "%SAVE%"
if not exist "%DEST%\" mkdir "%DEST%" || goto failed
if /I "%~dp0"=="%DEST%\" goto configure
for %%F in (color.ini user.css theme.js) do (
  copy /y "%~dp0%%F" "%DEST%\%%F" >nul || goto failed
)
:configure
spicetify.exe config current_theme Sonora color_scheme Iris inject_css 1 inject_theme_js 1 replace_colors 1 expose_apis 1
if errorlevel 1 goto failed
spicetify.exe apply
if errorlevel 1 goto failed
echo.
echo Open Settings in Spotify and look for Sonora, or press Ctrl+Shift+M.
echo If Spicetify printed an error above, see README.md for help.
pause
exit /b 0
:missing
echo Install Spicetify first from https://spicetify.app/docs/getting-started
echo Then reopen this installer.
goto stop
:incomplete
echo Extract the complete ZIP first. Keep Install.cmd beside color.ini, user.css and theme.js.
goto stop
:nocfg
echo No Spicetify config found. Set up Spicetify and run spicetify backup apply first.
goto stop
:backupfailed
echo Could not save the previous configuration. No theme changes were made.
goto stop
:failed
echo Installation did not finish. Check the message above.
echo For first-time setup, run spicetify backup apply in PowerShell.
echo To undo the configuration change, see README.md. Your backup is in
echo "%SAVE%"
:stop
pause
exit /b 1
