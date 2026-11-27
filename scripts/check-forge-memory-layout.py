"""Compile a small ELF example and inspect the storage sections it uses."""

import re
import subprocess
import tempfile
from pathlib import Path


SOURCE = """
int started = 7;
int quota = 4;
int pending;
int before_work;

int run_job(void) {
    int scratch = 3;
    started += scratch;
    pending += 1;
    return started + pending + quota + before_work;
}
"""


def main():
    with tempfile.TemporaryDirectory(prefix="csquest-memory-layout-") as directory:
        source = Path(directory) / "layout.c"
        target = source.with_suffix(".o")
        source.write_text(SOURCE, encoding="utf-8")
        subprocess.run(
            ["clang", "--target=x86_64-unknown-linux-gnu", "-ffreestanding", "-fno-common",
             "-O0", "-c", str(source), "-o", str(target)],
            check=True,
        )
        result = subprocess.run(
            ["llvm-readobj", "--symbols", "--sections", str(target)],
            check=True, capture_output=True, text=True, encoding="utf-8",
        ).stdout
    sections = {}
    for symbol in re.findall(r"Symbol \{(.*?)\n\s*\}", result, flags=re.S):
        name = re.search(r"Name: (\S+)", symbol)
        section = re.search(r"Section: (\S+)", symbol)
        if name and section:
            sections[name.group(1)] = section.group(1)
    expected = {
        "run_job": ".text", "started": ".data", "quota": ".data",
        "pending": ".bss", "before_work": ".bss",
    }
    assert {symbol: sections[symbol] for symbol in expected} == expected
    assert re.search(r"Name: \.bss[^\n]*\n\s*Type: SHT_NOBITS", result)
    print(expected)


if __name__ == "__main__":
    main()
