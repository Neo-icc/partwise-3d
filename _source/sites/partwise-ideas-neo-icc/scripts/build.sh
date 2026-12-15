set -eu
node --check worker/index.js
mkdir -p dist/server dist/.openai
cp worker/index.js dist/server/index.js
cp .openai/hosting.json dist/.openai/hosting.json
if [ -d drizzle ]; then cp -r drizzle dist/; fi
