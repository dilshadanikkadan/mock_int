from __future__ import annotations

import re
from dataclasses import dataclass, field
from collections.abc import Iterator

from mockint.domain.enums import Persona

_SLUG_RE = re.compile(r"[^a-z0-9]+")


@dataclass
class KeyPoint:
    text: str
    all_of: list[list[str]] = field(default_factory=list)
    reject_if: list[str] = field(default_factory=list)


@dataclass
class TopicNode:
    """Nested interview topic tree; key_points are only on leaves."""

    id: str
    name: str
    weight: float
    keywords: list[str] = field(default_factory=list)
    key_points: list[KeyPoint] = field(default_factory=list)
    children: list[TopicNode] = field(default_factory=list)
    parent_id: str | None = None
    owner: Persona = Persona.TECH_LEAD


def slug_from_name(name: str, parent_id: str | None = None) -> str:
    base = _SLUG_RE.sub("", name.lower().strip())
    if not base:
        base = "topic"
    if parent_id:
        return f"{parent_id}.{base}"
    return base


def normalize_sibling_weights(nodes: list[TopicNode]) -> None:
    if not nodes:
        return
    total = sum(max(0.0, n.weight) for n in nodes)
    if total <= 0.0:
        share = 1.0 / len(nodes)
        for node in nodes:
            node.weight = share
        return
    for node in nodes:
        node.weight = max(0.0, node.weight) / total


def assign_parent_ids(node: TopicNode, parent_id: str | None = None) -> None:
    node.parent_id = parent_id
    for child in node.children:
        assign_parent_ids(child, node.id)


def iter_nodes(node: TopicNode) -> Iterator[TopicNode]:
    yield node
    for child in node.children:
        yield from iter_nodes(child)


def iter_leaves(node: TopicNode) -> Iterator[TopicNode]:
    if not node.children:
        yield node
        return
    for child in node.children:
        yield from iter_leaves(child)


def is_leaf(node: TopicNode) -> bool:
    return len(node.children) == 0


def validate_tree(root: TopicNode) -> list[str]:
    errors: list[str] = []
    seen_ids: set[str] = set()

    def visit(node: TopicNode) -> None:
        if node.id in seen_ids:
            errors.append(f"duplicate id: {node.id}")
        seen_ids.add(node.id)

        if node.weight < 0.0:
            errors.append(f"negative weight on {node.id}")

        leaf = is_leaf(node)
        if leaf and node.key_points and any(not kp.text.strip() for kp in node.key_points):
            errors.append(f"empty key point text on leaf {node.id}")
        if not leaf and node.key_points:
            errors.append(f"key_points on non-leaf {node.id}")

        child_sum = sum(c.weight for c in node.children)
        if node.children and abs(child_sum - 1.0) > 0.02:
            errors.append(
                f"children of {node.id} weights sum to {child_sum:.4f}, expected ~1.0"
            )

        for child in node.children:
            if child.parent_id != node.id:
                errors.append(f"child {child.id} parent_id does not match {node.id}")
            visit(child)

    if root.parent_id is not None:
        errors.append("root must have parent_id None")

    visit(root)
    return errors


def effective_leaf_weights(root: TopicNode) -> dict[str, float]:
    """Product of weights along the path from root to each leaf."""
    weights: dict[str, float] = {}

    def walk(node: TopicNode, prefix: float) -> None:
        here = prefix * node.weight
        if is_leaf(node):
            weights[node.id] = here
            return
        for child in node.children:
            walk(child, here)

    walk(root, 1.0)
    return weights