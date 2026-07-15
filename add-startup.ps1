$src = "C:\Users\Crystal\recipe-app\start-recipe-app.vbs"
$dst = [Environment]::GetFolderPath('Startup') + "\食谱应用.vbs"
Copy-Item $src $dst -Force
Write-Host "已添加到开机启动: $dst"
