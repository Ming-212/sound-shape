#!/usr/bin/env bash
# 日常更新一条命令：构建 → 提交并推送到 GitHub → 让服务器 git pull
# 用法：改好下面的 SERVER_IP 后，在 Git Bash 里执行  bash deploy/deploy.sh "这次改了什么"
set -euo pipefail

SERVER_IP="8.138.161.16"     # 阿里云轻量应用服务器公网 IP
SSH_USER="root"         # 登录用户名，一般是 root
SSH_PORT="22"
SSH_KEY="$HOME/.ssh/id_rsa"   # 用密钥登录就填路径；密码登录留空 ""

MSG="${1:-更新网站内容}"

# 定位到工程根目录（本脚本在 deploy/ 下）
cd "$(dirname "$0")/.."

echo "==> 1/3 构建"
npm run build

echo "==> 2/3 提交并推送到 GitHub"
git add -A
if git diff --cached --quiet; then
  echo "    没有内容变化，跳过提交"
else
  git commit -m "$MSG"
  git push
fi

echo "==> 3/3 服务器拉取最新版本"
SSH_OPTS="-p $SSH_PORT -o StrictHostKeyChecking=accept-new"
if [ -n "$SSH_KEY" ] && [ -f "$SSH_KEY" ]; then
  SSH_OPTS="$SSH_OPTS -i $SSH_KEY"
fi
ssh $SSH_OPTS "$SSH_USER@$SERVER_IP" "cd /opt/sound-shape && git pull --ff-only"

echo "完成：http://$SERVER_IP/ （强制刷新 Ctrl+F5 查看）"
