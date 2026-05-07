@echo off
chcp 65001 >nul
echo 正在启动AI日程助理系统...
echo.

if exist "dist" (
  echo 正在启动已构建的应用...
  npx electron .
) else (
  echo 未找到构建文件，将进入开发模式...
  echo.
  npm run dev
)

if errorlevel 1 (
  echo.
  echo 启动失败! 请确保已安装所有依赖:
  echo npm install
  echo.
  pause
) 