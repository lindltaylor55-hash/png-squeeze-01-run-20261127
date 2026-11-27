#!/bin/sh
# Test the entry on the kit's practice set.
#   KIT_DIR=<unpacked kit> ./test.sh
# Runs main.ts twice, checks the two runs are byte-identical, decodes every
# output and compares it pixel-for-pixel with its input, and prints each
# instance's bytes and points.
set -e
cd "$(dirname "$0")"
KIT_DIR="${KIT_DIR:-$HOME/workspace/makefun-kit/png-squeeze-01-run-20261127-kit}"
INPUT="$KIT_DIR/practice/input"
rm -rf /tmp/png-squeeze-test-a /tmp/png-squeeze-test-b
mkdir -p /tmp/png-squeeze-test-a /tmp/png-squeeze-test-b
echo "run 1..."
MAKEFUN_INPUT_DIR="$INPUT" MAKEFUN_OUTPUT_DIR=/tmp/png-squeeze-test-a node main.ts
echo "run 2..."
MAKEFUN_INPUT_DIR="$INPUT" MAKEFUN_OUTPUT_DIR=/tmp/png-squeeze-test-b node main.ts
diff -r /tmp/png-squeeze-test-a /tmp/png-squeeze-test-b && echo "DETERMINISM: two runs byte-identical"
KIT_DIR="$KIT_DIR" OUT_DIR=/tmp/png-squeeze-test-a node test.mjs
