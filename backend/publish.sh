#!/bin/sh
# Publishes the API to an Azure Function App (same approach as vezba 7).
#
#   az login
#   ./publish.sh <function-app-name>
#
# Linux packages for Python 3.12 are prepared here (also on macOS), so Azure does not
# have to build them (remote build often fails for packages like mssql-python).
set -eu
cd "$(dirname "$0")"

app_name="${1:-}"
if [ -z "$app_name" ]; then
    echo "Usage: ./publish.sh <function-app-name>" >&2
    exit 1
fi

project_dir="$PWD"
deploy_dir=$(mktemp -d "${TMPDIR:-/tmp}/brendini-deploy.XXXXXX")
trap 'rm -rf "$deploy_dir"' EXIT HUP INT TERM

cp function_app.py host.json requirements.txt .funcignore "$deploy_dir/"
cp -R functions services shared "$deploy_dir/"
find "$deploy_dir" -name __pycache__ -type d -prune -exec rm -rf {} +
printf '%s\n' '{"IsEncrypted":false,"Values":{"FUNCTIONS_WORKER_RUNTIME":"python"}}' > "$deploy_dir/local.settings.json"

"$project_dir/.venv/bin/python" -m pip install \
    --platform manylinux_2_28_x86_64 \
    --platform manylinux2014_x86_64 \
    --python-version 3.12 --implementation cp --abi cp312 \
    --only-binary=:all: --upgrade \
    --target "$deploy_dir/.python_packages/lib/site-packages" \
    -r "$project_dir/requirements.txt"

export PATH="$project_dir/.venv/bin:$PATH"
cd "$deploy_dir"
func azure functionapp publish "$app_name" --no-build
