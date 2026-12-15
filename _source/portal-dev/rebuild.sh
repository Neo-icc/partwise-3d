set -eu
cd "$(dirname "$0")"/..
mkdir -p partwise-3d
npm run build -- --outDir portal-dev/built-bike
(cd heart && npm run build -- --outDir ../portal-dev/built-heart)
cd portal-dev
node build.mjs
