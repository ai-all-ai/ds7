.PHONY: install dev build generate preview guard check images graphify graphify-check

install:
	npm install

dev:
	npm run dev

build:
	npm run build

generate:
	npm run generate

preview:
	npm run preview

guard:
	npx @ai.all/ds7 guard

check:
	npx @ai.all/ds7 check --strict

images:
	npx @ai.all/ds7 images

graphify:
	graphify update .

graphify-check:
	test -f graphify-out/graph.json
	test -f graphify-out/GRAPH_REPORT.md
	test -f graphify-out/wiki/index.md
	git diff --exit-code -- graphify-out/graph.json graphify-out/GRAPH_REPORT.md graphify-out/wiki/index.md
