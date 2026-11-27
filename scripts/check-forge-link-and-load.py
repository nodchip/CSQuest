"""Check the linker lesson against Clang, LLD and the Windows DLL loader."""

import os
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path


CALLER = """
extern int brighten(int value);
int counters[32];

int run_job(void) {
    ++counters[0];
    return brighten(2 + 3 * 4);
}
"""
LIBRARY = """
#ifdef _WIN32
#define EXPORTED __declspec(dllexport)
#else
#define EXPORTED
#endif

static int uses;
EXPORTED int brighten(int value) { return value + 3; }
EXPORTED int count_use(void) { return ++uses; }
"""
DLL_CHECK = """
from ctypes import CDLL, c_int
import sys
library = CDLL(sys.argv[1])
library.brighten.argtypes = [c_int]
library.brighten.restype = c_int
assert library.brighten(14) == 17
assert [library.count_use(), library.count_use()] == [1, 2]
try:
    library.missing_name
except AttributeError:
    pass
else:
    raise AssertionError("an undefined export was found")
"""


def run(*arguments, cwd, error=None):
    name, *args = arguments
    executable = shutil.which(name)
    if executable is None:
        raise FileNotFoundError(name)
    result = subprocess.run(
        [executable, *args], cwd=cwd, text=True, encoding="utf-8", errors="replace",
        capture_output=True,
    )
    if error is None:
        assert result.returncode == 0, result.stderr
    else:
        assert result.returncode != 0 and error in result.stderr, result.stderr
    return result.stdout


def check_elf(folder):
    clang = ("clang", "--target=x86_64-unknown-linux-gnu", "-fPIC", "-ffreestanding")
    linker = ("ld.lld", "-m", "elf_x86_64")
    run(*clang, "-O2", "-c", "caller.c", "-o", "caller.o", cwd=folder)
    run(*clang, "-O2", "-c", "library.c", "-o", "library.o", cwd=folder)
    run(*clang, "-O2", "-c", "duplicate.c", "-o", "duplicate.o", cwd=folder)
    run(*clang, "-O2", "-S", "-emit-llvm", "caller.c", "-o", "caller.ll", cwd=folder)
    assert re.search(r"@brighten\(.*\b14\)", (folder / "caller.ll").read_text(encoding="utf-8"))
    relocs = run("llvm-readobj", "--relocations", "caller.o", cwd=folder)
    assert re.search(r"R_X86_64_PLT32 brighten (?:0xFFFFFFFFFFFFFFFC|-4)", relocs)

    run(*linker, "--entry=run_job", "caller.o", "-o", "missing", cwd=folder,
        error="undefined symbol: brighten")
    run(*linker, "--entry=run_job", "caller.o", "library.o", "duplicate.o",
        "-o", "duplicate", cwd=folder, error="duplicate symbol: brighten")
    run("llvm-ar", "rcs", "liblight.a", "library.o", cwd=folder)
    run(*linker, "--entry=run_job", "caller.o", "liblight.a", "-o", "attached", cwd=folder)
    symbols = run("llvm-nm", "--defined-only", "attached", cwd=folder)
    assert re.search(r"\bT brighten\b", symbols)
    headers = run("llvm-readobj", "--file-headers", "--program-headers", "attached", cwd=folder)
    segments = re.findall(r"  ProgramHeader \{(.*?)\n  \}", headers, re.S)
    entry = int(re.search(r"Entry: (0x[\da-fA-F]+)", headers).group(1), 16)
    main_address = int(re.search(r"^([\da-fA-F]+) T run_job$", symbols, re.M).group(1), 16)
    assert entry == main_address
    assert any("PT_LOAD" in segment and "PF_X" in segment and "PF_W" not in segment
               for segment in segments)
    assert any(
        int(re.search(r"MemSize: (\d+)", segment).group(1))
        > int(re.search(r"FileSize: (\d+)", segment).group(1))
        for segment in segments if "PT_LOAD" in segment and "PF_W" in segment
    )

    run(*linker, "-shared", "-soname", "liblight.so", "library.o", "-o", "liblight.so", cwd=folder)
    for method in ("now", "lazy"):
        run(*linker, "--entry=run_job", "--dynamic-linker", "/lib64/ld-linux-x86-64.so.2",
            "caller.o", "liblight.so", "-z", method, "-o", method, cwd=folder)
        dynamic = run("llvm-readobj", "--dynamic-table", "--relocations", method, cwd=folder)
        assert re.search(r"NEEDED.+liblight\.so", dynamic)
        assert "JUMP_SLOT" in dynamic and "brighten" in dynamic
        assert ("BIND_NOW" in dynamic or "Flags: NOW" in dynamic) == (method == "now")


def main():
    with tempfile.TemporaryDirectory(prefix="csquest-link-and-load-") as directory:
        folder = Path(directory)
        (folder / "caller.c").write_text(CALLER, encoding="utf-8")
        (folder / "library.c").write_text(LIBRARY, encoding="utf-8")
        (folder / "duplicate.c").write_text("int brighten(int value) { return value + 9; }", encoding="utf-8")
        check_elf(folder)
        if os.name == "nt":
            run("clang", "-shared", "library.c", "-o", "light.dll", cwd=folder)
            for _ in range(2):
                run(sys.executable, "-c", DLL_CHECK, str(folder / "light.dll"), cwd=folder)
    print({"elf_linking": True, "independent_dll_processes": 2 if os.name == "nt" else 0})


if __name__ == "__main__":
    main()
