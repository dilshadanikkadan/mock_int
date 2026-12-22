from mockint.domain.topic_tree import TopicNode, TopicTree


def test_rollup_coverage_uses_children() -> None:
    tree = TopicTree()
    tree.add_node(TopicNode(id="root", label="Systems"))
    tree.add_node(TopicNode(id="child", label="Caching", parent_id="root", coverage=0.5))
    rolled = tree.rollup_coverage()
    assert rolled["child"] == 0.5
    assert rolled["root"] >= 0.5