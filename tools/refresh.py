import json
import re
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

ids = ",".join(str(universe) for universe, _ in games)
listing = fetch(f"https://games.roblox.com/v1/games?universeIds={ids}")["data"]
visits = {game["id"]: game["visits"] for game in listing if game["visits"] >= EARLY_ACCESS_LIMIT}

stats = {}
for universe, invite in games:
    if universe in visits:
        stats[universe] = {"visits": visits[universe]}
    elif invite:
        details = fetch(f"https://discord.com/api/v10/invites/{invite}?with_counts=true")
        stats[universe] = {"members": details["approximate_member_count"]}

output = {"checked": date.today().isoformat(), "games": stats}
(ROOT / "stats.js").write_text(f"const STATS = {json.dumps(output, indent=2)};\n", encoding="utf-8")
print(f"{len(visits)} games with visits, {len(stats) - len(visits)} with Discord members")
