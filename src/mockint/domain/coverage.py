from __future__ import annotations

from dataclasses import dataclass, field

from mockint.domain.plan_tree import TopicNode, effective_leaf_weights, is_leaf, iter_nodes


@dataclass
class PointCoverage:
    is_covered: bool = False
    evidence: str | None = None


@dataclass
class CoverageState:
    """Per-session coverage; plan tree stays a reusable template."""

    points: dict[tuple[str, int], PointCoverage] = field(default_factory=dict)

    def get(self, leaf_id: str, point_index: int) -> PointCoverage:
        return self.points.setdefault((leaf_id, point_index), PointCoverage())


def mark_point(
    state: CoverageState,
    leaf_id: str,
    point_index: int,
    evidence: str | None = None,
) -> None:
    entry = state.get(leaf_id, point_index)
    entry.is_covered = True
    if evidence is not None:
        entry.evidence = evidence


def leaf_coverage_fraction(
    leaf: TopicNode,
    state: CoverageState,
) -> float:
    if not leaf.key_points:
        return 0.0
    covered = sum(
        1
        for i in range(len(leaf.key_points))
        if state.get(leaf.id, i).is_covered
    )
    return covered / len(leaf.key_points)


def rollup_node(node: TopicNode, state: CoverageState) -> float:
    if is_leaf(node):
        return leaf_coverage_fraction(node, state)
    if not node.children:
        return 0.0
    return sum(child.weight * rollup_node(child, state) for child in node.children)


def rollup(root: TopicNode, state: CoverageState) -> float:
    """Weighted coverage of the whole plan in [0, 1]."""
    return rollup_node(root, state)


@dataclass(frozen=True)
class UncoveredTarget:
    leaf_id: str
    key_point_index: int
    priority: float


def next_uncovered(root: TopicNode, state: CoverageState) -> UncoveredTarget | None:
    """
    Pick the leaf with highest effective_weight * uncovered_fraction, then the
    first uncovered key point on that leaf (tree order for stable tests).
    """
    eff = effective_leaf_weights(root)
    best: UncoveredTarget | None = None

    for leaf in iter_nodes(root):
        if not is_leaf(leaf) or not leaf.key_points:
            continue
        uncovered = [
            i
            for i in range(len(leaf.key_points))
            if not state.get(leaf.id, i).is_covered
        ]
        if not uncovered:
            continue
        fraction = len(uncovered) / len(leaf.key_points)
        priority = eff.get(leaf.id, 0.0) * fraction
        if best is None or priority > best.priority:
            best = UncoveredTarget(
                leaf_id=leaf.id,
                key_point_index=uncovered[0],
                priority=priority,
            )
    return best