#!/usr/bin/env python3
"""Generate CRD reference pages from the vendored OpenAPI schemas.

Source of the YAML is schema/crds/, copied from kubeWAF pull request 191
(commit recorded in schema/SOURCE). Re-run after replacing those files:

    python3 scripts/generate-reference.py
    python3 scripts/generate-reference.py --check
"""

from __future__ import annotations

import argparse
import sys
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parents[1]
CRD_DIR = ROOT / "schema" / "crds"
OUT_DIR = ROOT / "docs" / "reference" / "generated"
SOURCE = (ROOT / "schema" / "SOURCE").read_text().strip()

SKIP_TOP = {"apiVersion", "kind", "metadata"}

# Stable nav order.
ORDER = [
    "Protection",
    "RuleSet",
    "CRS",
    "Exclusion",
    "SecRule",
    "SecAction",
    "Include",
    "SecPolicy",
]


def load_crds() -> list[dict]:
    crds = []
    for path in sorted(CRD_DIR.glob("*.yaml")):
        doc = yaml.safe_load(path.read_text())
        if not isinstance(doc, dict) or doc.get("kind") != "CustomResourceDefinition":
            continue
        crds.append(doc)
    crds.sort(key=lambda c: ORDER.index(c["spec"]["names"]["kind"]) if c["spec"]["names"]["kind"] in ORDER else 99)
    return crds


def esc(text: str) -> str:
    return (
        text.replace("&", "&amp;")
        .replace("<", "&lt;")
        .replace(">", "&gt;")
        .replace("|", "\\|")
        .replace("\n", " ")
        .strip()
    )


def type_name(schema: dict) -> str:
    if "$ref" in schema:
        return schema["$ref"].rsplit("/", 1)[-1]
    if "enum" in schema and schema.get("type") == "string" and len(schema["enum"]) <= 8:
        return "enum"
    t = schema.get("type")
    if t == "array":
        item = schema.get("items") or {}
        return f"array of {type_name(item)}"
    if t == "object" and "properties" not in schema and "additionalProperties" in schema:
        add = schema["additionalProperties"]
        if add is True:
            return "object"
        return f"map of {type_name(add)}"
    if not t and "properties" in schema:
        return "object"
    return t or "object"


def constraints(schema: dict) -> list[str]:
    bits = []
    for key, label in (
        ("default", "default"),
        ("minimum", "minimum"),
        ("maximum", "maximum"),
        ("minLength", "min length"),
        ("maxLength", "max length"),
        ("minItems", "min items"),
        ("maxItems", "max items"),
        ("pattern", "pattern"),
        ("format", "format"),
    ):
        if key in schema:
            bits.append(f"{label} `{schema[key]}`")
    if schema.get("enum") and len(schema["enum"]) <= 12:
        joined = ", ".join(f"`{v}`" for v in schema["enum"])
        bits.append(f"enum {joined}")
    if schema.get("nullable"):
        bits.append("nullable")
    for rule in schema.get("x-kubernetes-validations") or []:
        msg = rule.get("message") or rule.get("rule")
        if msg:
            bits.append(f"validation: {esc(msg)}")
    return bits


def walk(schema: dict, prefix: str, required: set[str], lines: list[str], depth: int) -> None:
    props = schema.get("properties") or {}
    if not props and schema.get("type") == "array":
        items = schema.get("items") or {}
        walk(items, prefix + "[]", set(items.get("required") or []), lines, depth)
        return
    for name, prop in props.items():
        path = f"{prefix}.{name}" if prefix else name
        if prefix == "" and name in SKIP_TOP:
            continue
        req = "required" if name in required else "optional"
        heading = "#" * min(depth, 6)
        lines.append(f"{heading} `{path}`")
        lines.append("")
        desc = (prop.get("description") or "").strip()
        if desc:
            lines.append(esc(desc))
            lines.append("")
        meta = [f"**Type:** {type_name(prop)}", f"**{req}**"]
        extra = constraints(prop)
        if extra:
            meta.append("**Constraints:** " + "; ".join(extra))
        lines.append(" ".join(meta))
        lines.append("")
        enums = prop.get("enum") or []
        if len(enums) > 12:
            lines.append("<details>")
            lines.append(f"<summary>{len(enums)} allowed values</summary>")
            lines.append("")
            lines.append(", ".join(f"`{v}`" for v in enums))
            lines.append("")
            lines.append("</details>")
            lines.append("")
        if prop.get("type") == "array":
            items = prop.get("items") or {}
            item_req = set(items.get("required") or [])
            item_rules = constraints(items)
            if item_rules and "properties" not in items:
                lines.append("Each item: " + "; ".join(item_rules) + ".")
                lines.append("")
            if items.get("properties"):
                walk(items, path + "[]", item_req, lines, depth + 1)
            elif items.get("x-kubernetes-validations"):
                pass
        elif prop.get("properties"):
            walk(prop, path, set(prop.get("required") or []), lines, depth + 1)
        elif prop.get("additionalProperties") not in (None, True, False) and isinstance(prop.get("additionalProperties"), dict):
            add = prop["additionalProperties"]
            if add.get("properties"):
                walk(add, path + ".*", set(add.get("required") or []), lines, depth + 1)


def render(crd: dict) -> str:
    spec = crd["spec"]
    names = spec["names"]
    kind = names["kind"]
    group = spec["group"]
    version = spec["versions"][0]
    schema = version["schema"]["openAPIV3Schema"]
    scope = spec.get("scope", "Namespaced")
    short = ", ".join(f"`{s}`" for s in names.get("shortNames") or []) or "none"
    cats = ", ".join(names.get("categories") or []) or "none"
    plural = names["plural"]
    lines = [
        "---",
        f"title: {kind}",
        f"description: Field reference for {group}/{version['name']} {kind}.",
        "outline: deep",
        "---",
        "",
        f"# {kind}",
        "",
        f"`{group}/{version['name']}`, plural `{plural}`, scope {scope.lower()}, short name {short}. Categories: {cats}.",
        "",
        "Generated from the CRD OpenAPI schema. Do not edit this page by hand.",
        "",
        "```text",
        SOURCE,
        "```",
        "",
        "Regenerate with `make reference`.",
        "",
    ]
    cols = version.get("additionalPrinterColumns") or []
    if cols:
        lines.append("## Printer columns")
        lines.append("")
        lines.append("| Column | Type | JSON path |")
        lines.append("| --- | --- | --- |")
        for col in cols:
            lines.append(f"| {esc(col.get('name',''))} | {esc(col.get('type',''))} | `{esc(col.get('jsonPath',''))}` |")
        lines.append("")
    obj_rules = schema.get("x-kubernetes-validations") or []
    if obj_rules:
        lines.append("## Object validation")
        lines.append("")
        for rule in obj_rules:
            msg = rule.get("message") or rule.get("rule")
            lines.append(f"- {esc(str(msg))}")
        lines.append("")
    lines.append("## Fields")
    lines.append("")
    walk(schema, "", set(schema.get("required") or []), lines, 3)
    text = "\n".join(lines).rstrip() + "\n"
    return text


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--check", action="store_true", help="exit 1 if generated pages are stale")
    args = parser.parse_args()
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    written = []
    stale = False
    for crd in load_crds():
        kind = crd["spec"]["names"]["kind"]
        slug = kind.lower()
        body = render(crd)
        path = OUT_DIR / f"{slug}.md"
        written.append(path.name)
        if args.check:
            current = path.read_text() if path.exists() else ""
            if current != body:
                print(f"stale: {path.relative_to(ROOT)}", file=sys.stderr)
                stale = True
        else:
            path.write_text(body)
            print(f"wrote {path.relative_to(ROOT)}")
    index = ["# Generated CRD pages", ""]
    for name in written:
        index.append(f"- [{name[:-3]}](./{name})")
    index_path = OUT_DIR / "README.md"
    # README is not a docs page we link; keep it out of the site via srcExclude if needed.
    if not args.check:
        # Drop pages for kinds that disappeared.
        for old in OUT_DIR.glob("*.md"):
            if old.name not in written and old.name != "README.md":
                old.unlink()
    return 1 if stale else 0


if __name__ == "__main__":
    sys.exit(main())
