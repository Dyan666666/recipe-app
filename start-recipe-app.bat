@echo off
title 食谱应用
set NODE_PATH=C:\Users\Crystal\AppData\Local\Programs\cursor\resources\app\resources\helpers\node.exe
cd /d C:\Users\Crystal\recipe-app

%NODE_PATH% serve.js
pause
