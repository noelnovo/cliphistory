#!/bin/sh
# Packs site/dist, which "npm run build" makes, and the Kubernetes files into the directory given as $1.
# The result depends only on the content, so an unchanged site gives equal files.
set -eu
here=$(cd "$(dirname "$0")" && pwd)
mkdir -p "$1"
test -f "$here/../dist/index.html" || { echo "Build the site first" >&2; exit 1; }
tar -C "$here/../dist" --sort=name --mtime=@0 --owner=0 --group=0 --numeric-owner --mode='a+rX,u+w,go-w' -cf "$1/site.tar" .
gzip -9nf "$1/site.tar"
# Kubernetes does not accept more than 1 MiB of data in one ConfigMap, so there are three.
size=$(wc -c < "$1/site.tar.gz")
test "$size" -lt 2200000 || { echo "The packed site is too large: $size bytes" >&2; exit 1; }
split -n 3 -d -a 1 "$1/site.tar.gz" "$1/site."
rm "$1/site.tar.gz"
install -m 644 "$here/k8s.yaml" "$here/kustomization.yaml" "$here/sws.toml" "$1/"
