#!/usr/bin/env bash

set -eu

echo Linting resources

# Pre-align formatting of empty files with Weblate so that any error in the following
# lints doesn't result in unformatted empty files that would pollute the unstaged changes
sed --in-place 's/^{}$/{\n}/' src/server/*json src/client/*json

echo Fix broken interpolation markup
sed --in-place 's/% {/%{/g' src/server/*json src/client/*json
# Can't make it work with [] character shortlist
# sed --in-place --regexp-extended 's/%[([](\w+)[)\]]/%{\1}/g' src/server/*json src/client/*json
# so using (|) groups instead
sed --in-place --regexp-extended 's/%(\(|\[)(\w+)(\)|\])/%{\2}/g' src/server/*json src/client/*json

sed --in-place --regexp-extended 's/ \{(\w+)\}/%{\1}/g' src/server/*json src/client/*json
sed --in-place --regexp-extended 's/\*\*\{(\w+)\}/**%{\1}/g' src/server/*json src/client/*json

echo Trim values
sed --in-place 's/: "\s+/: "/g' src/server/*json src/client/*json
sed --in-place 's/\s+",/",/g' src/server/*json src/client/*json

echo Fix wellknown typos
sed --in-place 's/smart_counts/smart_count/g' src/server/*json src/client/*json

echo Detect suspicious html markup
./scripts/maintenance/detect_suspicious_html_markup.sh
echo Remove stalled keys
./scripts/maintenance/remove_stalled_keys.sh
echo Reorder all resources
./scripts/reorder/reorder_all_resources.sh
echo Check variable interpolation
./scripts/maintenance/check_variable_interpolation.js

echo Fix markdown links
sed --in-place 's/(]\s+()/](/' src/server/*json src/client/*json

echo Lint French
json-apply --in-place ./scripts/lint/french.js src/server/fr.json src/client/fr.json src/wikidata/fr.json

echo Align formatting of empty files with Weblate
sed --in-place 's/^{}$/{\n}/' src/server/*json src/client/*json

echo Done
