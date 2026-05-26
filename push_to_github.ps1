# GitHub 推送脚本
# 使用方法：在 PowerShell 中运行 .\push_to_github.ps1
# 请确保您已经在 GitHub 上创建了一个空仓库

param(
    [string]$repoUrl = ""
)

Write-Host "==========================================" -ForegroundColor Cyan
Write-Host "      记账应用 - GitHub 推送脚本           " -ForegroundColor Cyan
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host ""

# 检查是否提供了仓库 URL
if (-not $repoUrl) {
    Write-Host "请在 GitHub 上创建一个新仓库，然后获取仓库 URL" -ForegroundColor Yellow
    Write-Host "例如：https://github.com/your-username/your-repo-name.git" -ForegroundColor Yellow
    $repoUrl = Read-Host "请输入您的 GitHub 仓库 URL"
}

# 验证仓库 URL
if (-not ($repoUrl -match "https://github\.com/[\w-]+/[\w-]+\.git")) {
    Write-Host "错误：无效的 GitHub 仓库 URL" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "📦 正在初始化 Git 仓库..." -ForegroundColor Green

# 初始化 git 仓库
git init

# 设置用户名和邮箱（使用全局配置）
Write-Host "🔧 配置 Git 用户信息..." -ForegroundColor Green
git config user.email
git config user.name

Write-Host ""
Write-Host "📝 添加文件到暂存区..." -ForegroundColor Green
git add .

Write-Host ""
Write-Host "✍️ 提交初始版本..." -ForegroundColor Green
git commit -m "feat: 初始化记账应用项目"

Write-Host ""
Write-Host "🔗 添加远程仓库..." -ForegroundColor Green
git remote add origin $repoUrl

Write-Host ""
Write-Host "🚀 推送到 GitHub..." -ForegroundColor Green
git branch -M main
git push -u origin main

Write-Host ""
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host "✅ 项目已成功推送到 GitHub！" -ForegroundColor Green
Write-Host "仓库地址: $repoUrl" -ForegroundColor Cyan
Write-Host "==========================================" -ForegroundColor Cyan

Write-Host ""
Write-Host "💡 提示：" -ForegroundColor Yellow
Write-Host "1. 打开浏览器访问您的 GitHub 仓库" -ForegroundColor Gray
Write-Host "2. 可以在仓库中添加 README、LICENSE 等文件" -ForegroundColor Gray
Write-Host "3. 后续开发可以使用 git push 推送更新" -ForegroundColor Gray
