@echo off
chcp 65001 >nul
echo 正在启动AI日程助理系统开发预览...
echo.
echo 请等待应用启动，这可能需要几秒钟的时间...
echo.
echo 安装依赖中...
call npm install
if %errorlevel% neq 0 (
  echo 依赖安装失败，请检查错误信息
  pause
  exit /b %errorlevel%
)
echo 依赖安装完成，启动应用...
call npm run dev 