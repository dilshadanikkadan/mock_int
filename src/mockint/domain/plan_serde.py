from __future__ import annotations

from typing import Any

from mockint.domain.enums import Persona
from mockint.domain.plan_tree import KeyPoint, TopicNode


def topic_node_to_dict(node: TopicNode) -> dict[str, Any]:
    return {
        "id": node.id,
        "name": node.name,
        "weight": node.weight,
        "keywords": list(node.keywords),
        "key_points": [
            {
                "text": kp.text,
                "all_of": [list(grp) for grp in kp.all_of],
                "reject_if": list(kp.reject_if),
            }
            for kp in node.key_points
        ],
        "children": [topic_node_to_dict(c) for c in node.children],
        "parent_id": node.parent_id,
        "owner": node.owner.value,
    }


def topic_node_from_dict(data: dict[str, Any]) -> TopicNode:
    key_points = []
    for kp in data.get("key_points", []):
        raw_groups = kp.get("all_of", [])
        groups: list[list[str]] = []
        if raw_groups and isinstance(raw_groups[0], list):
            groups = [[str(w) for w in grp] for grp in raw_groups]
        key_points.append(
            KeyPoint(
                text=str(kp["text"]),
                all_of=groups,
                reject_if=[str(r) for r in kp.get("reject_if", [])],
            )
        )
    return TopicNode(
        id=str(data["id"]),
        name=str(data["name"]),
        weight=float(data["weight"]),
        keywords=[str(k) for k in data.get("keywords", [])],
        key_points=key_points,
        children=[topic_node_from_dict(c) for c in data.get("children", [])],
        parent_id=data.get("parent_id"),
        owner=Persona(str(data.get("owner", Persona.TECH_LEAD.value))),
    )