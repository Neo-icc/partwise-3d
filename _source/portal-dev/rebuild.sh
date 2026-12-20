set -eu
cd "$(dirname "$0")"/..
npm run check:structure
mkdir -p partwise-3d
npm run build -- --outDir portal-dev/built-bike
(cd heart && npm run build -- --outDir ../portal-dev/built-heart)
node engines/build.mjs
node camera/build.mjs
node lab/check.mjs
node lab/sense-check.mjs
node lab/build.mjs
cd portal-dev
node build.mjs
