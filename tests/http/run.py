#!/usr/bin/env python3
"""Recorded HTTP exchanges with the real server.

Starts ./http-server with each config used in tests/http/cases.txt, sends every
case with curl, and compares the normalised response with the recording in
tests/http/out/<name>.txt. The browser demo replays the same recordings.

  tests/http/run.py            check every case
  tests/http/run.py --update   re-record (refused if the server crashed or
                               AddressSanitizer reported an error)
  tests/http/run.py NAME...    only these cases
"""
import os, re, shlex, signal, socket, subprocess, sys, time, hashlib

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
HERE = os.path.join(ROOT, "tests", "http")
OUT = os.path.join(HERE, "out")
TEXT = re.compile(r"^(text/|application/(json|javascript|xml))")


def cases():
    for n, line in enumerate(open(os.path.join(HERE, "cases.txt"), encoding="utf-8"), 1):
        line = line.rstrip("\n")
        if not line.strip() or line.lstrip().startswith("#"):
            continue
        name, config, port, args, about = [p.strip() for p in line.split("|", 4)]
        yield {"name": name, "config": config, "port": int(port), "args": args, "about": about}


def wait_port(port, seconds=8):
    end = time.time() + seconds
    while time.time() < end:
        with socket.socket() as s:
            if s.connect_ex(("127.0.0.1", port)) == 0:
                return True
        time.sleep(0.1)
    return False


def normalise(raw: bytes) -> str:
    if ROOT.encode() in raw:  # CGI echoes absolute paths, so the length varies too
        raw = re.sub(rb"(?im)^(content-length:).*$", rb"\1 (depends on the checkout path)\r", raw.replace(ROOT.encode(), b"<repo>"), count=1)
    # autoindex shows modification times, which follow the checkout
    raw = re.sub(rb"\d{2}-[A-Z][a-z]{2}-\d{4} \d{2}:\d{2}", b"DD-Mon-YYYY hh:mm", raw)
    head, _, body = raw.partition(b"\r\n\r\n")
    lines = [l for l in head.decode("latin-1").split("\r\n") if not l.lower().startswith("date:")]
    ctype = next((l.split(":", 1)[1].strip() for l in lines if l.lower().startswith("content-type:")), "")
    out = "\n".join(lines) + "\n\n"
    if not body:
        return out
    if TEXT.match(ctype) or not ctype:
        try:
            text = body.decode("utf-8")
            keep = text.split("\n")
            out += "\n".join(keep[:80]) + ("\n…" if len(keep) > 80 else "")
            return out.rstrip("\n") + "\n"
        except UnicodeDecodeError:
            pass
    return out + f"<{len(body)} bytes, sha256 {hashlib.sha256(body).hexdigest()[:16]}>\n"


def run(selected, update):
    todo = [c for c in cases() if not selected or c["name"] in selected]
    os.makedirs(OUT, exist_ok=True)
    env = dict(os.environ, ASAN_OPTIONS="detect_leaks=0:halt_on_error=1")
    passed = failed = 0
    import itertools
    # consecutive cases with the same config share one server run, in file order
    for config, group in itertools.groupby(todo, key=lambda c: c["config"]):
        group = list(group)
        log = open(os.path.join(HERE, ".server.log"), "wb")
        server = subprocess.Popen(["./http-server", config], cwd=ROOT, stdout=log, stderr=subprocess.STDOUT, env=env)
        ports = sorted({c["port"] for c in group})
        if not all(wait_port(p) for p in ports):
            print(f"FAIL  {config}: server did not listen on {ports}")
            server.kill(); failed += len(group); continue
        for c in group:
            url = f"http://127.0.0.1:{c['port']}"
            argv = ["curl", "-s", "-i", "--max-time", "5", "--path-as-is"] + shlex.split(c["args"].replace("URL", url))
            res = subprocess.run(argv, cwd=ROOT, capture_output=True)
            shown = "$ curl -i " + c["args"].replace("URL", f"http://localhost:{c['port']}")
            got = f"{shown}\n{normalise(res.stdout) if res.stdout else f'(no response, curl exit {res.returncode})'}"
            path = os.path.join(OUT, c["name"] + ".txt")
            want = open(path, encoding="utf-8").read() if os.path.exists(path) else None
            if update:
                if server.poll() is not None:
                    print(f"FAIL  {c['name']}: server exited ({server.returncode}), not recorded"); failed += 1; continue
                open(path, "w", encoding="utf-8").write(got)
            if update or got == want:
                passed += 1; print(f"ok    {c['name']}: {c['about']}")
            else:
                failed += 1; print(f"FAIL  {c['name']}: {c['about']}")
                import difflib
                for l in list(difflib.unified_diff((want or "").splitlines(), got.splitlines(), "recorded", "now", lineterm=""))[:20]:
                    print("      " + l)
        alive = server.poll() is None
        server.send_signal(signal.SIGINT)
        try: server.wait(3)
        except subprocess.TimeoutExpired: server.kill(); server.wait()
        log.close()
        text = open(os.path.join(HERE, ".server.log"), "rb").read().decode("utf-8", "replace")
        if not alive:
            failed += 1; print(f"FAIL  {config}: server crashed during the cases (exit {server.returncode})")
        if "AddressSanitizer" in text:
            failed += 1; print(f"FAIL  {config}: AddressSanitizer report"); print(text[text.index("AddressSanitizer") - 200:][:1500])
    print(f"{passed} passed, {failed} failed")
    return failed == 0


if __name__ == "__main__":
    args = sys.argv[1:]
    update = "--update" in args
    sys.exit(0 if run([a for a in args if a != "--update"], update) else 1)
