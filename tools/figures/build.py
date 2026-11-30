"""Build drawings: build.py [name] | build.py --out <dir>. Runs tools/figures/<name>.py for each."""
import os
import runpy
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
SKIP = {"iso", "build"}
import iso  # the same module the figure files import, so CALLOUTS can be reset


def main(argv):
    names = []
    while argv:
        a = argv.pop(0)
        if a == "--out":
            if not argv:
                sys.exit("build.py: --out needs a directory")
            os.environ["FIGURES_OUT"] = str(Path(argv.pop(0)).resolve())
        else:
            names.append(a)
    if not names:
        names = sorted(p.stem for p in HERE.glob("*.py") if p.stem not in SKIP)
    failed = []
    for n in names:
        path = HERE / f"{n}.py"
        if not path.exists():
            print(f"build.py: no figure file tools/figures/{n}.py", file=sys.stderr)
            failed.append(n)
            continue
        iso.CALLOUTS.clear()
        try:
            runpy.run_path(str(path), run_name="__main__")
        except SystemExit as e:
            if e.code not in (None, 0):
                print(f"build.py: {n} failed: {e.code}", file=sys.stderr)
                failed.append(n)
        except Exception as e:
            print(f"build.py: {n} failed: {type(e).__name__}: {e}", file=sys.stderr)
            failed.append(n)
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
