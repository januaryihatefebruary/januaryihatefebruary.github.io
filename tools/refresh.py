import json
import re
import urllib.error
import urllib.request
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
EARLY_ACCESS_LIMIT = 100_000


def fetch(url):
    request = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    with urllib.request.urlopen(request, timeout=20) as response:
        return json.load(response)


source = (ROOT / "games.js").read_text(encoding="utf-8")
games = [
    (int(universe), invite)
    for universe, invite in re.findall(r'universe: (\d+)(?:.*?discord: "([^"]+)")?.*', source)
]

previous = json.loads((ROOT / "stats.js").read_text(encoding="utf-8").split("=", 1)[1].rstrip().rstrip(";"))["games"]

ids = ",".join(str(universe) for universe, _ in games)
listing = fetch(f"https://games.roblox.com/v1/games?universeIds={ids}")["data"]
visits = {game["id"]: game["visits"] for game in listing}

stats = {}
for universe, invite in games:
    known = previous.get(str(universe), {})
    count = visits.get(universe, 0)
    if count >= max(EARLY_ACCESS_LIMIT, known.get("visits", 0)):
        stats[universe] = {"visits": count}
    elif "visits" in known:
        print(f"{universe}: Roblox returned {count} visits, keeping {known['visits']}")
        stats[universe] = known
    elif invite:
        try:
            details = fetch(f"https://discord.com/api/v10/invites/{invite}?with_counts=true")
            stats[universe] = {"members": details["approximate_member_count"]}
        except urllib.error.URLError as error:
            print(f"{universe}: Discord lookup failed ({error}), keeping {known}")
            if known:
                stats[universe] = known

output = {"checked": date.today().isoformat(), "games": stats}
(ROOT / "stats.js").write_text(f"const STATS = {json.dumps(output, indent=2)};\n", encoding="utf-8", newline="\n")
print(f"{len(stats)} of {len(games)} games have a figure")
