#!/usr/bin/env bash

set -euo pipefail

if [[ $# > 1 ]]; then
  echo "usage: $0 <config_file>"
  echo
  echo "   <config_file>   HTTP server config file"
  exit 1
fi

if [ $# -eq 0 ]; then
  ./http-server
  exit 0
fi

readonly CONFIG_FILE=$1

./http-server ${CONFIG_FILE}

# bash
