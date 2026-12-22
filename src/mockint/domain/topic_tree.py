from __future__ import annotations

from dataclasses import dataclass, field


@dataclass
class TopicNode:
    id: str
    label: str
    parent_id: str | None = None
    coverage: float = 0.0
    evidence: list[str] = field(default_factory=list)

    def add_evidence(self, quote: str, weight: float = 0.25) -> None:
        self.evidence.append(quote)
        self.coverage = min(1.0, self.coverage + weight)


@dataclass
class TopicTree:
    """JD-derived topic hierarchy with rollup coverage."""

    roots: list[TopicNode] = field(default_factory=list)
    nodes: dict[str, TopicNode] = field(default_factory=dict)

    def add_node(self, node: TopicNode) -> None:
        self.nodes[node.id] = node
        if node.parent_id is None:
            self.roots.append(node)

    def rollup_coverage(self) -> dict[str, float]:
        child_map: dict[str, list[str]] = {}
        for node in self.nodes.values():
            if node.parent_id:
                child_map.setdefault(node.parent_id, []).append(node.id)

        def visit(node_id: str) -> float:
            node = self.nodes[node_id]
            children = child_map.get(node_id, [])
            if not children:
                return node.coverage
            child_cov = sum(visit(c) for c in children) / len(children)
            return max(node.coverage, child_cov)

        return {node_id: visit(node_id) for node_id in self.nodes}