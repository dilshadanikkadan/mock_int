from __future__ import annotations

from collections import defaultdict

from mockint.domain.plan_tree import TopicNode, iter_leaves

MAX_LEAVES_PER_KEYWORD = 4


def build_keyword_index(root: TopicNode) -> dict[str, list[str]]:
    """
    Map keyword -> leaf ids that use it.

    Keywords shared by a few leaves are kept (cross-topic detection). Keywords
    linked to too many leaves are dropped as too generic to help.
    """
    raw: dict[str, set[str]] = defaultdict(set)

    for leaf in iter_leaves(root):
        for keyword in leaf.keywords:
            normalized = keyword.strip().lower()
            if not normalized:
                continue
            raw[normalized].add(leaf.id)

    index: dict[str, list[str]] = {}
    for keyword, leaf_ids in raw.items():
        if len(leaf_ids) >= MAX_LEAVES_PER_KEYWORD:
            continue
        index[keyword] = sorted(leaf_ids)
    return index