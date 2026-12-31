@echo off
setlocal EnableDelayedExpansion

:: ============================================================
::  deploy.bat - publish pcmadankumar.github.io
::  (Option A, 17 Dec 2026: this folder IS the git copy of the site;
::   nothing is copied from another folder, so work pushed from
::   GitHub or another computer can never be overwritten.)
::  GitHub sign-in: Git Credential Manager / GitHub CLI. No token here.
:: ============================================================

cd /d "%~dp0"
echo.
echo  Portfolio: publish to pcmadankumar.github.io
echo  --------------------------------------------
echo.

git --version >nul 2>&1
if errorlevel 1 (
    echo  Git is not installed. Install it from https://git-scm.com/download/win and try again.
    pause & exit /b 1
)
git rev-parse --is-inside-work-tree >nul 2>&1
if errorlevel 1 (
    echo  This folder is not set up as the site's git copy yet. Ask Claude Code to set it up.
    pause & exit /b 1
)
for /f %%b in ('git rev-parse --abbrev-ref HEAD') do set BRANCH=%%b
if /i not "!BRANCH!"=="main" (
    echo  You are on branch "!BRANCH!", not main. Nothing was published.
    pause & exit /b 1
)

:: ---- 1. Get the latest version from GitHub first ----
echo  Getting the latest version from GitHub...
git pull --rebase --autostash origin main
if errorlevel 1 goto :pullfailed
:: The pull can succeed and still leave half-merged files when unsaved work here clashes.
git ls-files -u | findstr "." >nul
if not errorlevel 1 (
    echo.
    echo  Your unpublished changes here clash with newer changes from GitHub,
    echo  so nothing was published. These files need sorting out:
    echo.
    git diff --name-only --diff-filter=U
    echo.
    echo  Your own changes are also kept safe in "git stash". Ask Claude Code to sort it out.
    pause & exit /b 1
)
echo  [OK] Up to date with GitHub.
echo.

:: ---- 2. Rebuild menus, blog cards, feeds and sitemap ----
echo  Rebuilding the site...
python -I tools\build.py
if errorlevel 1 (
    echo.
    echo  The build stopped with an error, so nothing was published.
    pause & exit /b 1
)
echo  [OK] Site rebuilt.
echo.

:: ---- 3. Commit and publish ----
git add -A
:: Stop if the look from before 31 Dec 2026 has come back. Update these two checks at the next redesign.
git grep -l --cached -F "family=JetBrains+Mono:wght@400;500;600&family=Space+Grotesk" -- "*.html"
if not errorlevel 1 (
    echo.
    echo  The old design is back in the files listed above, so nothing was published.
    echo  Ask Claude Code to bring them up to the Lilac Road look, then run this again.
    pause & exit /b 1
)
git grep -q --cached -F "Bricolage" -- css/theme.css
if errorlevel 1 (
    echo.
    echo  The Lilac Road design is missing from this folder, so nothing was published.
    echo  Ask Claude Code to bring it back from GitHub, then run this again.
    pause & exit /b 1
)
git diff --cached --quiet
if not errorlevel 1 (
    echo  Nothing new to publish. The live site already matches this folder.
    pause & exit /b 0
)
echo  These files will be published:
git diff --cached --name-status
echo.
for /f "tokens=*" %%d in ('powershell -NoProfile -Command "Get-Date -Format \"yyyy-MM-dd HH:mm:ss\""') do set TIMESTAMP=%%d
git commit -q -m "Portfolio update: !TIMESTAMP!"
if errorlevel 1 (
    echo  The commit failed. Nothing was published.
    pause & exit /b 1
)

git push origin main
if errorlevel 1 (
    echo.
    echo  GitHub has newer changes. Getting them and trying once more...
    git pull --rebase origin main
    if errorlevel 1 goto :pullfailed
    git push origin main
    if errorlevel 1 (
        echo.
        echo  Still could not publish. Your changes are saved on this computer, not lost.
        echo  Check your internet connection, or ask Claude Code.
        pause & exit /b 1
    )
)
echo.
echo  [OK] Published. The live site updates in about a minute.
echo       https://pcmadankumar.github.io
pause
exit /b 0

:pullfailed
echo.
echo  Getting the latest version from GitHub did not finish cleanly,
echo  so nothing was published. Here is what git says:
echo.
git status
echo.
echo  If it mentions a conflict, ask Claude Code to sort it out, then run this again.
pause
exit /b 1
