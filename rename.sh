#!/bin/bash
# Usage: ./rename.sh NEWNAME   -> renames app "games-web" in all k8s files
[ -z "$1" ] && { echo "Usage: ./rename.sh NEWNAME"; exit 1; }
sed -i "s/games-web/$1/g" k8s/*.yaml run.sh
echo "Renamed games-web -> $1"
