@echo off
setlocal
cd /d "%~dp0"
set "FX=%WINDIR%\Microsoft.NET\Framework64\v4.0.30319"
set "REF=/r:%FX%\WPF\PresentationFramework.dll /r:%FX%\WPF\PresentationCore.dll /r:%FX%\WPF\WindowsBase.dll /r:System.Xaml.dll /r:System.Web.Extensions.dll /r:System.Security.dll /r:System.Drawing.dll /r:System.Windows.Forms.dll /r:System.Net.Http.dll"
if not exist "..\out" mkdir "..\out"
set "ART="
setlocal EnableDelayedExpansion
for %%f in (assets\*.png) do set "ART=!ART! /resource:%%f,%%~nxf"
set "MAIN=/target:winexe /main:Bluz.Desk /out:..\out\BLUZLTRONIC.exe"
if /I "%1"=="test" set "MAIN=/target:exe /main:Bluz.Verify /out:..\out\Verify.exe ..\test\Verify.cs"
"%FX%\csc.exe" /nologo /codepage:65001 /optimize+ /platform:anycpu /win32manifest:app.manifest /resource:theme.xaml,theme.xaml /win32icon:brand.ico %REF% !ART! %MAIN% *.cs
exit /b %ERRORLEVEL%
