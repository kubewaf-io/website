#!/usr/bin/env python3
"""Generate CRD reference data from the vendored OpenAPI schemas.

Writes one JSON document and a short markdown page per kind. The page renders
that JSON with the CrdReference Vue component. Re-run after replacing schema/crds:

    python3 scripts/generate-reference.py
    python3 scripts/generate-reference.py --check
"""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parents[1]
CRD_DIR = ROOT / "schema" / "crds"
OUT_DIR = ROOT / "docs" / "reference" / "generated"
SOURCE = (ROOT / "schema" / "SOURCE").read_text().strip()

SKIP_TOP = {"apiVersion", "kind", "metadata"}

ORDER = [
    "WAFPolicy",
    "RuleSet",
    "CrowdSecCollection",
    "CRS",
    "Exclusion",
    "SecRule",
    "SecAction",
    "Include",
]

EXAMPLES = {
    "WAFPolicy": """\
apiVersion: waf.kubewaf.io/v1alpha1
kind: WAFPolicy
metadata:
  name: checkout
spec:
  targetRefs:
    - group: gateway.networking.k8s.io
      kind: HTTPRoute
      name: checkout
  mode: Blocking
""",
    "RuleSet": """\
apiVersion: waf.kubewaf.io/v1alpha1
kind: RuleSet
metadata:
  name: baseline
spec:
  ruleRefs:
    - group: waf.kubewaf.io
      kind: CRS
      name: baseline-crs
""",
    "CrowdSecCollection": """\
apiVersion: waf.kubewaf.io/v1alpha1
kind: CrowdSecCollection
metadata:
  name: vpatch
spec:
  name: crowdsecurity/vpatch-example
  appsec-rules:
    - name: crowdsecurity/vpatch-example
      description: example
      rules:
        - zones: [URI]
          transform: [lowercase]
          match:
            type: endsWith
            value: /admin
""",
    "CRS": """\
apiVersion: waf.kubewaf.io/v1alpha1
kind: CRS
metadata:
  name: baseline-crs
spec:
  paranoia: 2
""",
    "Exclusion": """\
apiVersion: waf.kubewaf.io/v1alpha1
kind: Exclusion
metadata:
  name: session-a
spec:
  reason: Session-A is the gateway cookie, not an attack
  rules:
    ids: [942340]
  targets:
    - REQUEST_COOKIES:Session-A
""",
    "SecRule": """\
apiVersion: seclang.kubewaf.io/v1alpha1
kind: SecRule
metadata:
  name: block-sqlmap
spec:
  metadata:
    id: 100001
    phase: 1
  chain:
    - targets:
        - name: REQUEST_HEADERS
          selector: User-Agent
      operator:
        name: rx
        value: (?i)sqlmap
      actions:
        disruptive:
          type: deny
""",
    "SecAction": """\
apiVersion: seclang.kubewaf.io/v1alpha1
kind: SecAction
metadata:
  name: note
spec:
  metadata:
    id: 100010
    phase: 1
  actions:
    nonDisruptive:
      - type: setvar
        value: tx.note=1
""",
    "Include": """\
apiVersion: waf.kubewaf.io/v1alpha1
kind: Include
metadata:
  name: crs-setup
spec:
  placement: BeforeCRS
  virtualPath: "@crs-setup.conf"
""",
}


def load_crds() -> list[dict]:
    crds = []
    for path in sorted(CRD_DIR.glob("*.yaml")):
        doc = yaml.safe_load(path.read_text())
        if not isinstance(doc, dict) or doc.get("kind") != "CustomResourceDefinition":
            continue
        crds.append(doc)
    crds.sort(key=lambda c: ORDER.index(c["spec"]["names"]["kind"]) if c["spec"]["names"]["kind"] in ORDER else 99)
    return crds


def one_line(text: str) -> str:
    return " ".join(text.split())


def source_commit() -> str:
    for line in SOURCE.splitlines():
        if line.startswith("commit:"):
            return line.split(":", 1)[1].strip()[:12]
    return ""


def constraint_badges(schema: dict) -> list[dict]:
    badges = []
    labels = (
        ("minimum", "min"),
        ("maximum", "max"),
        ("minLength", "min length"),
        ("maxLength", "max length"),
        ("minItems", "min items"),
        ("maxItems", "max items"),
        ("pattern", "pattern"),
        ("format", "format"),
    )
    for key, label in labels:
        if key in schema:
            badges.append({"label": label, "value": str(schema[key])})
    if schema.get("nullable"):
        badges.append({"label": "nullable", "value": ""})
    for rule in schema.get("x-kubernetes-validations") or []:
        msg = rule.get("message") or rule.get("rule")
        if msg:
            badges.append({"label": "rule", "value": one_line(str(msg))})
    return badges


def type_of(schema: dict) -> str:
    if schema.get("type") == "array":
        item = schema.get("items") or {}
        return f"{type_of(item)}[]"
    if schema.get("enum") and schema.get("type") == "string" and len(schema["enum"]) <= 8:
        return "string"
    extra = schema.get("additionalProperties")
    if schema.get("type") == "object" and "properties" not in schema and isinstance(extra, dict):
        return f"map[string]{type_of(extra)}"
    if not schema.get("type") and "properties" in schema:
        return "object"
    return schema.get("type") or "object"


def children_of(schema: dict, path: str) -> list[dict]:
    if schema.get("type") == "array":
        item = schema.get("items") or {}
        return children_of(item, path)
    props = schema.get("properties") or {}
    required = set(schema.get("required") or [])
    nodes = [field_node(name, prop, path, name in required) for name, prop in props.items()]
    extra = schema.get("additionalProperties")
    if isinstance(extra, dict) and extra.get("properties") and not props:
        nodes = children_of(extra, path)
    return nodes


def field_node(name: str, schema: dict, parent: str, required: bool) -> dict:
    path = f"{parent}.{name}" if parent else name
    enums = list(schema.get("enum") or [])
    item = schema.get("items") or {} if schema.get("type") == "array" else {}
    # String-array enums live on items. Object items keep theirs on child fields.
    if not enums and isinstance(item, dict) and item.get("enum") and "properties" not in item:
        enums = list(item["enum"])
    default = schema["default"] if "default" in schema else None
    node = {
        "name": name,
        "path": path,
        "type": type_of(schema),
        "required": required,
        "description": one_line(schema.get("description") or ""),
        "default": default,
        "enum": [str(value) for value in enums],
        "constraints": constraint_badges(schema),
        "children": children_of(schema, path),
    }
    if item:
        extra = constraint_badges(item)
        if extra and "properties" not in item:
            node["constraints"].extend(extra)
    return node


def section(schema: dict, key: str) -> list[dict]:
    prop = (schema.get("properties") or {}).get(key) or {}
    return children_of(prop, key)


def document(crd: dict) -> dict:
    spec = crd["spec"]
    names = spec["names"]
    kind = names["kind"]
    version = spec["versions"][0]
    schema = version["schema"]["openAPIV3Schema"]
    rules = []
    for rule in schema.get("x-kubernetes-validations") or []:
        msg = rule.get("message") or rule.get("rule")
        if msg:
            rules.append(one_line(str(msg)))
    columns = []
    for col in version.get("additionalPrinterColumns") or []:
        columns.append({
            "name": col.get("name", ""),
            "type": col.get("type", ""),
            "jsonPath": col.get("jsonPath", ""),
        })
    return {
        "kind": kind,
        "group": spec["group"],
        "version": version["name"],
        "plural": names["plural"],
        "scope": spec.get("scope", "Namespaced"),
        "shortNames": names.get("shortNames") or [],
        "categories": names.get("categories") or [],
        "sourceCommit": source_commit(),
        "example": EXAMPLES.get(kind, "").rstrip() + "\n",
        "validations": rules,
        "printerColumns": columns,
        "spec": section(schema, "spec"),
        "status": section(schema, "status"),
    }


def markdown(data: dict) -> str:
    kind = data["kind"]
    slug = kind.lower()
    description = f"Field reference for {data['group']}/{data['version']} {kind}."
    return (
        "---\n"
        f"title: {kind}\n"
        f"description: {description}\n"
        "outline: false\n"
        "---\n\n"
        "<script setup>\n"
        f"import data from './{slug}.json'\n"
        "</script>\n\n"
        "<CrdReference :data=\"data\" />\n"
    )


def dumps(data: dict) -> str:
    return json.dumps(data, indent=2, ensure_ascii=False) + "\n"


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    keep_md = set()
    keep_json = set()
    stale = False
    for crd in load_crds():
        data = document(crd)
        slug = data["kind"].lower()
        md_name = f"{slug}.md"
        json_name = f"{slug}.json"
        keep_md.add(md_name)
        keep_json.add(json_name)
        md_body = markdown(data)
        json_body = dumps(data)
        for name, body in ((md_name, md_body), (json_name, json_body)):
            path = OUT_DIR / name
            if args.check:
                current = path.read_text() if path.exists() else ""
                if current != body:
                    print(f"stale: {path.relative_to(ROOT)}", file=sys.stderr)
                    stale = True
            else:
                path.write_text(body)
                print(f"wrote {path.relative_to(ROOT)}")
    if not args.check:
        for old in OUT_DIR.iterdir():
            if old.suffix == ".md" and old.name not in keep_md:
                old.unlink()
            if old.suffix == ".json" and old.name not in keep_json:
                old.unlink()
    return 1 if stale else 0


if __name__ == "__main__":
    sys.exit(main())
