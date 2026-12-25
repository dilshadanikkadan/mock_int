from __future__ import annotations

import json
from pathlib import Path

from mockint.services.plan_content import CONTENT_ROOT

MIN_KEY_POINTS = 2
MAX_KEY_POINTS = 4
MIN_KEY_POINT_WORDS = 3


def iter_level_files() -> list[Path]:
    files: list[Path] = []
    if not CONTENT_ROOT.is_dir():
        return files
    for skill_dir in sorted(CONTENT_ROOT.iterdir()):
        if not skill_dir.is_dir():
            continue
        for path in sorted(skill_dir.glob("*.json")):
            if path.name == "skill.json":
                continue
            files.append(path)
    return files


def validate_level_file(path: Path) -> list[str]:
    errors: list[str] = []
    data = json.loads(path.read_text(encoding="utf-8"))
    topic_names: set[str] = set()

    for topic in data.get("topics", []):
        topic_name = str(topic.get("name", "")).strip()
        if not topic_name:
            errors.append(f"{path}: topic missing name")
            continue
        if topic_name.lower() in topic_names:
            errors.append(f"{path}: duplicate topic name '{topic_name}'")
        topic_names.add(topic_name.lower())

        sub_names: set[str] = set()
        for sub in topic.get("subtopics", []):
            sub_name = str(sub.get("name", "")).strip()
            if not sub_name:
                errors.append(f"{path}/{topic_name}: subtopic missing name")
                continue
            if sub_name.lower() in sub_names:
                errors.append(f"{path}/{topic_name}: duplicate subtopic '{sub_name}'")
            sub_names.add(sub_name.lower())

            kps = sub.get("key_points", [])
            if not MIN_KEY_POINTS <= len(kps) <= MAX_KEY_POINTS:
                errors.append(
                    f"{path}/{topic_name}/{sub_name}: "
                    f"expected {MIN_KEY_POINTS}-{MAX_KEY_POINTS} key points, got {len(kps)}"
                )
            for kp in kps:
                text = str(kp.get("text", "")).strip()
                if len(text.split()) < MIN_KEY_POINT_WORDS:
                    errors.append(
                        f"{path}/{topic_name}/{sub_name}: key point too short: '{text}'"
                    )
                groups = kp.get("all_of", [])
                if not groups or not any(groups):
                    errors.append(
                        f"{path}/{topic_name}/{sub_name}: key point missing all_of groups"
                    )
                for grp in groups:
                    if not grp:
                        errors.append(
                            f"{path}/{topic_name}/{sub_name}: empty keyword group in all_of"
                        )

    return errors


def validate_all_content_files() -> list[str]:
    errors: list[str] = []
    for path in iter_level_files():
        errors.extend(validate_level_file(path))
    return errors