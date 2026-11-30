#!/bin/sh
# with-lock.sh <name> <cmd...>: run under flock on /tmp/portfolio-<name>.lock, waiting for it.
[ $# -ge 2 ] || { echo "usage: with-lock.sh <name> <cmd...>" >&2; exit 2; }
name=$1; shift
PORTFOLIO_LOCK=$name exec flock "/tmp/portfolio-$name.lock" "$@"
