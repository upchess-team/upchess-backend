"""Codex 작업 전후의 스키마 파일을 비교해 ERD 검토 범위를 전달한다."""

import difflib
import hashlib
import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile


def git(cwd, *args):
    return subprocess.check_output(["git", *args], cwd=cwd)


def snapshot(root):
    paths = git(
        root, "ls-files", "-z", "--cached", "--others", "--exclude-standard",
        "--", ":(glob)src/**/*.entity.ts", ":(glob)src/database/migrations/*.ts",
    )
    files = {}
    for name in os.fsdecode(paths).split("\0"):
        path = root / name
        if name and path.is_file() and not path.is_symlink():
            files[name] = path.read_text(encoding="utf-8")
    return files


def save(path, value):
    # 동시에 읽더라도 완성된 파일만 보이도록 같은 디렉터리에서 교체한다.
    with tempfile.NamedTemporaryFile(dir=path.parent, delete=False) as output:
        output.write(value.encode("utf-8"))
    os.replace(output.name, path)


def handle(event):
    root = Path(os.fsdecode(git(event["cwd"], "rev-parse", "--show-toplevel")).rstrip("\n"))
    git_dir = os.fsdecode(git(root, "rev-parse", "--absolute-git-dir")).rstrip("\n")
    session = hashlib.sha256(event["session_id"].encode()).hexdigest()
    directory = Path(git_dir) / "sync-erd" / session
    baseline = directory / "baseline.json"
    patch = directory / "changes.diff"
    turn = event["turn_id"]

    if event["hook_event_name"] == "UserPromptSubmit":
        directory.mkdir(mode=0o700, parents=True, exist_ok=True)
        if not baseline.exists() or json.loads(baseline.read_text())["turn"] != turn:
            patch.unlink(missing_ok=True)
            save(baseline, json.dumps({"turn": turn, "files": snapshot(root)}))
        return {}

    if event["hook_event_name"] != "Stop" or not baseline.exists():
        return {}
    start = json.loads(baseline.read_text())
    if start["turn"] != turn:
        return {}
    before = start["files"]
    after = snapshot(root)
    diff = []
    for name in sorted(before.keys() | after.keys()):
        if before.get(name) == after.get(name):
            continue
        diff.append(f"diff --git a/{name} b/{name}\n")
        diff.extend(difflib.unified_diff(
            before.get(name, "").splitlines(keepends=True),
            after.get(name, "").splitlines(keepends=True),
            f"a/{name}" if name in before else "/dev/null",
            f"b/{name}" if name in after else "/dev/null",
        ))
    if not diff:
        baseline.unlink(missing_ok=True)
        return {}
    changes = "".join(diff)
    # 다른 훅이 턴을 연장해도 같은 변경은 한 번만 전달한다.
    if patch.exists() and patch.read_text() == changes:
        return {}
    save(patch, changes)
    return {
        "decision": "block",
        "reason": f"$sync-erd 스킬을 실행하세요. 이번 작업의 변경 범위는 {patch} 파일의 diff입니다. "
                  "구조 변경을 판별하고 반영 또는 미반영 결과를 보고하세요.",
    }


if __name__ == "__main__":
    print(json.dumps(handle(json.load(sys.stdin)), ensure_ascii=False))
