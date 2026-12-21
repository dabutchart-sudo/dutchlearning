#!/usr/bin/env python3
"""Verify the private MacBook checkpoint without changing an active checkout."""

import hashlib
import subprocess
import sys
import tarfile
import tempfile
import zipfile
from pathlib import Path


EXPECTED_SHA256 = "7e02756cb1a9f51731c3b05c6eda2119072e99a2b7496aaa264bca0bf3681ced"
BASE_COMMIT = "44312f6e91296c337445243778dce4a3aeceec74"
ROOT = "zin-mac-archive-20261221"
UNTRACKED = {
    "docs/question-gallery-review.md",
    "src/engine/question-type-gallery.js",
    "src/ui/question-type-gallery.css",
    "src/ui/question-type-gallery.js",
    "tests/f4-proof-recovery.test.js",
    "tests/question-type-gallery.test.js",
    "tests/save-warning-recovery.test.js",
    "tests/study-viewport.test.js",
}


def run(*args):
    return subprocess.run(args, check=True, text=True, stdout=subprocess.PIPE, stderr=subprocess.PIPE).stdout


def main(path):
    archive = Path(path).expanduser().resolve()
    if not archive.is_file():
        raise ValueError(f"Archive not found: {archive}")
    digest = hashlib.sha256(archive.read_bytes()).hexdigest()
    if digest != EXPECTED_SHA256:
        raise ValueError(f"SHA-256 mismatch: {digest}")

    with tempfile.TemporaryDirectory(prefix="zin-mac-recovery-") as tmp:
        temp = Path(tmp)
        with zipfile.ZipFile(archive) as z:
            if z.testzip() is not None:
                raise ValueError("ZIP integrity check failed")
            required = [
                "all-local-refs.bundle", "mac-git-complete.tar.gz",
                "main-working-tree.patch", "untracked-source.tar.gz",
            ]
            for name in required:
                member = f"{ROOT}/{name}"
                if member not in z.namelist():
                    raise ValueError(f"Missing {member}")
                (temp / name).write_bytes(z.read(member))

        checkout = temp / "recovered"
        run("git", "clone", "--quiet", str(temp / "all-local-refs.bundle"), str(checkout))
        private_branches = (
            "codex/dab-191-speaking-loop", "codex/direct-course-actions",
            "codex/phone-validation-302-303", "codex/speaking-later-review",
            "feature/a1-17-20-capability-gaps", "feature/a1-21-22-place-directions",
            "feature/a1-23-24-requests-connectors", "feature/a1-25-26-consolidation-checkpoint",
            "feature/conversation-product-direction", "fix/flashcard-rating-hit-target",
        )
        for branch in private_branches:
            run("git", "-C", str(checkout), "show-ref", "--verify", f"refs/remotes/origin/{branch}")
        run("git", "-C", str(checkout), "checkout", "--quiet", "--detach", BASE_COMMIT)
        run("git", "-C", str(checkout), "apply", "--check", "--binary", str(temp / "main-working-tree.patch"))
        run("git", "-C", str(checkout), "apply", "--binary", str(temp / "main-working-tree.patch"))
        # macOS tar stores extended attributes as ._ AppleDouble entries. Some
        # Windows tar versions materialise those as eight extra source files.
        # Extract only the eight named source files, independent of platform.
        extracted = set()
        with tarfile.open(temp / "untracked-source.tar.gz", "r:gz") as source:
            for member in source:
                if Path(member.name).name.startswith("._"):
                    continue
                if member.name not in UNTRACKED or not member.isfile():
                    raise ValueError(f"Unexpected untracked archive member: {member.name}")
                data = source.extractfile(member)
                if data is None:
                    raise ValueError(f"Cannot read {member.name}")
                target = checkout / member.name
                target.parent.mkdir(parents=True, exist_ok=True)
                target.write_bytes(data.read())
                extracted.add(member.name)
        if extracted != UNTRACKED:
            raise ValueError(f"Missing untracked source: {sorted(UNTRACKED - extracted)}")
        status = run("git", "-C", str(checkout), "status", "--short").splitlines()
        modified = sum(line.startswith(" M ") for line in status)
        untracked = sum(line.startswith("?? ") for line in status)
        if (modified, untracked) != (20, 8):
            raise ValueError(f"Unexpected recovered status: {modified} modified, {untracked} untracked")

        metadata = temp / "metadata"
        metadata.mkdir()
        run("tar", "-xzf", str(temp / "mac-git-complete.tar.gz"), "-C", str(metadata))
        stash = run("git", f"--git-dir={metadata / '.git'}", "stash", "list").splitlines()
        if len(stash) != 7:
            raise ValueError(f"Expected seven stash entries; found {len(stash)}")
        for label in (
            "docs/refresh-141-state", "feature/question-type-gallery",
            "fix/unmirror-english-face", "fix/menu-polish",
            "fix/flashcard-listen-ios", "feature/always-increment-release-version",
            "feature/dab-83-flashcard-verification-support",
        ):
            if not any(label in entry for entry in stash):
                raise ValueError(f"Missing stash: {label}")

    print(f"PASS: SHA-256 {digest}")
    print("PASS: 20 modified files and eight untracked source files recovered")
    print("PASS: all seven named stashes recovered from separate Git metadata")
    print("PASS: ten branch histories with unpublished commits present in bundle")
    print("No active checkout was changed. Retain the archive and MacBook files until cleanup is approved.")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        print("Usage: py tools\\verify-mac-migration-archive.py PATH_TO_ZIP", file=sys.stderr)
        raise SystemExit(2)
    try:
        main(sys.argv[1])
    except (OSError, subprocess.CalledProcessError, ValueError, zipfile.BadZipFile, tarfile.TarError) as exc:
        print(f"FAIL: {exc}", file=sys.stderr)
        raise SystemExit(1)
