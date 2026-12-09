.PHONY: reference check build links

reference:
	python3 scripts/generate-reference.py

check:
	python3 scripts/generate-reference.py --check

build:
	npm run build

links: build
	npm run links
