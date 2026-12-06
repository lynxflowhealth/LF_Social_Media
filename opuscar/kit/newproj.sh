#!/bin/sh
# newproj.sh <project> "<title>" <bg-colour>: index.html from kit/canvas.html
K=$(cd "$(dirname "$0")" && pwd)
sed -e "s|TITLE|$2|" -e "s|BG|$3|" "$K/canvas.html" > "$1/index.html"
