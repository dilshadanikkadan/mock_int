from __future__ import annotations

import json
from dataclasses import dataclass
from pathlib import Path

from mockint.domain.enums import Persona
from mockint.domain.plan_tree import (
    KeyPoint,
    TopicNode,
    assign_parent_ids,
    normalize_sibling_weights,
    slug_from_name,
)

CONTENT_ROOT = Path(__file__).resolve().parent.parent / "content" / "skills"
_DEFAULT_OWNER = Persona.TECH_LEAD


class SkillNotFoundError(Exception):
    def __init__(self, skill: str) -> None:
        super().__init__(f"unknown skill: {skill}")
        self.skill = skill


class LevelNotFoundError(Exception):
    def __init__(self, skill: str, level: str) -> None:
        super().__init__(f"unknown level '{level}' for skill '{skill}'")
        self.skill = skill
        self.level = level


@dataclass(frozen=True)
class SkillSummary:
    skill_id: str
    name: str
    levels: tuple[str, ...]


def list_skill_ids() -> list[str]:
    if not CONTENT_ROOT.is_dir():
        return []
    return sorted(
        p.name for p in CONTENT_ROOT.iterdir() if p.is_dir() and (p / "skill.json").is_file()
    )


def list_skills() -> list[SkillSummary]:
    return [_skill_summary(skill_id) for skill_id in list_skill_ids()]


def skill_display_name(skill_id: str) -> str:
    return _read_skill_json(skill_id)[0]


def load_topic_tree(skill_id: str, level: str) -> TopicNode:
    name, levels = _read_skill_json(skill_id)
    level_key = level.strip().lower()
    if level_key not in levels:
        raise LevelNotFoundError(skill_id, level)

    level_path = CONTENT_ROOT / skill_id / f"{level_key}.json"
    if not level_path.is_file():
        raise LevelNotFoundError(skill_id, level)

    data = json.loads(level_path.read_text(encoding="utf-8"))
    root_id = f"{skill_id}.{level_key}"
    topic_nodes: list[TopicNode] = []

    for topic in data.get("topics", []):
        topic_name = str(topic["name"])
        topic_id = f"{root_id}.{slug_from_name(topic_name)}"
        subtopic_nodes: list[TopicNode] = []

        for sub in topic.get("subtopics", []):
            sub_name = str(sub["name"])
            sub_id = f"{topic_id}.{slug_from_name(sub_name)}"
            keywords = sorted({kw.strip().lower() for kw in sub.get("keywords", []) if kw.strip()})
            key_points = [
                KeyPoint(
                    text=str(kp["text"]),
                    all_of=[
                        [str(w).strip() for w in grp if str(w).strip()]
                        for grp in kp.get("all_of", [])
                    ],
                    reject_if=[str(r).strip() for r in kp.get("reject_if", []) if str(r).strip()],
                )
                for kp in sub.get("key_points", [])
            ]
            subtopic_nodes.append(
                TopicNode(
                    id=sub_id,  
                    name=sub_name,
                    weight=1.0,
                    keywords=keywords,
                    key_points=key_points,
                )
            )

        topic_nodes.append(
            TopicNode(
                id=topic_id,
                name=topic_name,
                weight=float(topic.get("weight", 3)),
                children=subtopic_nodes,
            )
        )

    normalize_sibling_weights(topic_nodes)
    for topic in topic_nodes:
        normalize_sibling_weights(topic.children)

    root = TopicNode(
        id=root_id,
        name=f"{name} ({level_key})",
        weight=1.0,
        children=topic_nodes,
        owner=_DEFAULT_OWNER,
    )
    assign_parent_ids(root)
    return root


# Backwards-compatible name for tests and callers.
load_plan = load_topic_tree


def _skill_summary(skill_id: str) -> SkillSummary:
    name, levels = _read_skill_json(skill_id)
    return SkillSummary(skill_id=skill_id, name=name, levels=levels)


def _read_skill_json(skill_id: str) -> tuple[str, tuple[str, ...]]:
    path = CONTENT_ROOT / skill_id / "skill.json"
    if not path.is_file():
        raise SkillNotFoundError(skill_id)
    raw = json.loads(path.read_text(encoding="utf-8"))
    levels = tuple(
        str(lv).strip().lower() for lv in raw.get("levels", []) if str(lv).strip()
    )
    return str(raw["name"]), levels