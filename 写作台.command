#!/bin/bash
# 双击后请保留终端窗口。按 Control+C 可停止本地写作台。
set -u

show_error() {
    printf '写作台无法启动。%s\n' "$1" >&2
    if [[ -t 0 ]]; then
        read -r -p '按回车键退出。' _
    fi
    exit 1
}

unset CDPATH
project_dir="$(cd -P "$(dirname "$0")" && pwd -P)" || show_error '无法定位项目目录。'
cd "$project_dir" || show_error '无法打开项目目录。'

if [[ -f "$project_dir/editor.mjs" ]]; then
    editor="$project_dir/editor.mjs"
elif [[ -f "$project_dir/_source/editor.mjs" ]]; then
    editor="$project_dir/_source/editor.mjs"
else
    show_error '找不到 editor.mjs。请完整解压项目，并将此启动文件保留在项目根目录。'
fi

for runtime in "$(type -P node)" /opt/homebrew/bin/node /usr/local/bin/node /Applications/ChatGPT.app/Contents/Resources/node; do
    [[ -x "$runtime" ]] || continue
    if "$runtime" -e 'process.exit(Number(process.versions.node.split(".")[0]) >= 22 ? 0 : 1)' 2>/dev/null; then
        exec "$runtime" "$editor" --open
    fi
done

show_error '未找到可用的 Node.js 22 或更高版本。请前往 https://nodejs.org/ 安装最新版 LTS，然后重新双击此文件。'
