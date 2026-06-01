#!/usr/bin/env python3
"""Generate 前30页 / 后30页 for software copyright: 50 effective (non-blank) lines per page."""
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
EXCLUDE_DIRS = {"node_modules", "unpackage", ".git", "uni_modules"}
# 行政区划等大数据文件：计入仓库总量，但不宜占满「后30页」；软著提交可单独说明或作为附件
EXCLUDE_FILES = {"utils/area.js"}
EXTS = {".vue", ".js", ".ts", ".css", ".scss"}
LINES_PER_PAGE = 50
NUM_PAGES = 30
TARGET_NONBLANK = LINES_PER_PAGE * NUM_PAGES  # 1500


def skip(p: Path) -> bool:
    return any(part in EXCLUDE_DIRS for part in p.parts)


def collect_files():
    files = []
    for p in ROOT.rglob("*"):
        if not p.is_file():
            continue
        if p.suffix.lower() not in EXTS:
            continue
        if skip(p):
            continue
        rel = p.relative_to(ROOT).as_posix()
        if rel in EXCLUDE_FILES:
            continue
        files.append(p)
    return sorted(files, key=lambda x: str(x).replace("\\", "/"))


def read_lines(path: Path):
    try:
        raw = path.read_text(encoding="utf-8")
    except UnicodeDecodeError:
        raw = path.read_text(encoding="utf-8", errors="replace")
    return raw.splitlines(keepends=True)


def build_stream():
    """Return list of line strings in order: file header + content."""
    lines_all = []
    for p in collect_files():
        rel = p.relative_to(ROOT).as_posix()
        header = f"// ========== {rel} ==========\n"
        lines_all.append(header)
        chunk = read_lines(p)
        if chunk and not chunk[-1].endswith("\n"):
            chunk[-1] = chunk[-1] + "\n"
        lines_all.extend(chunk)
    return lines_all


def count_nonblank(lines):
    return sum(1 for ln in lines if ln.strip())


def end_index_after_n_nonblank(lines, n: int):
    """Smallest end such that lines[:end] contains exactly n non-blank lines (or all if fewer)."""
    nb = 0
    for i, ln in enumerate(lines):
        if ln.strip():
            nb += 1
            if nb >= n:
                return i + 1
    return len(lines)


def start_index_for_last_n_nonblank(lines, n: int):
    """Smallest start such that lines[start:] contains exactly n non-blank lines (or 0 if too few)."""
    total = count_nonblank(lines)
    if total <= n:
        return 0
    need_skip = total - n
    nb = 0
    for i, ln in enumerate(lines):
        if ln.strip():
            nb += 1
            if nb > need_skip:
                return i
    return 0


def add_page_marks(lines, title: str) -> str:
    """Insert page separators every 50 non-blank lines."""
    out = []
    nb = 0
    page = 1
    out.append("\n" + "=" * 24 + " " + title + " " + "=" * 24 + "\n\n")
    for ln in lines:
        out.append(ln)
        if ln.strip():
            nb += 1
            if nb % LINES_PER_PAGE == 0:
                out.append(
                    f"\n\n----------- 第 {page} 页（本段已计满 {LINES_PER_PAGE} 条有效行）-----------\n\n"
                )
                page += 1
    return "".join(out)


def main():
    files = collect_files()
    lines_all = build_stream()
    total_nb = count_nonblank(lines_all)

    end_first = end_index_after_n_nonblank(lines_all, TARGET_NONBLANK)
    start_last = start_index_for_last_n_nonblank(lines_all, TARGET_NONBLANK)

    first_chunk = lines_all[:end_first]
    last_chunk = lines_all[start_last:]

    out_dir = ROOT / "copyright_source_extract"
    out_dir.mkdir(exist_ok=True)

    (out_dir / "前30页_连续源码.txt").write_text(
        add_page_marks(first_chunk, "前30页（每满50条有效行分页）"),
        encoding="utf-8",
    )
    (out_dir / "后30页_连续源码.txt").write_text(
        add_page_marks(last_chunk, "后30页（每满50条有效行分页）"),
        encoding="utf-8",
    )

    manifest = "\n".join(f"{i+1}. {p.relative_to(ROOT).as_posix()}" for i, p in enumerate(files))
    (out_dir / "源码文件清单与顺序.txt").write_text(manifest, encoding="utf-8")

    meta = []
    meta.append(f"参与文件数: {len(files)}（已排除大数据文件: {', '.join(sorted(EXCLUDE_FILES))}）")
    meta.append(f"拼接后总行数（含空行）: {len(lines_all)}")
    meta.append(f"有效行（非空行）总数: {total_nb}")
    meta.append(f"前30页截取: 物理行 {len(first_chunk)} 行, 有效行 {count_nonblank(first_chunk)}")
    meta.append(f"后30页截取: 物理行 {len(last_chunk)} 行, 有效行 {count_nonblank(last_chunk)}")
    meta.append("")
    meta.append("说明: 分页按「有效行」每满50行插入分页标记；空行仍保留在正文中但不计入每页50条。")
    (out_dir / "生成说明.txt").write_text("\n".join(meta), encoding="utf-8")

    print("\n".join(meta))
    print(f"\n输出目录: {out_dir}")


if __name__ == "__main__":
    main()
