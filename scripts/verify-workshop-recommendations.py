"""Verify workshop recommendation comparisons without exporting users or titles."""

import csv
import hashlib
import io
import json
import sys
import zipfile
from collections import defaultdict
from fractions import Fraction
from pathlib import Path

CHECKSUM = "696d65a3dfceac7c45750ad32df2c259311949efec81f0f144fdfb91ebc9e436"
BOUNDARY = 1483228800
CUTOFFS = (5, 10, 20)


def check(archive):
    if hashlib.sha256(archive.read_bytes()).hexdigest() != CHECKSUM:
        raise ValueError("Archive checksum does not match the fixed MovieLens slice")
    positive_item_users = defaultdict(set)
    training = defaultdict(list)
    future = defaultdict(set)
    before, after = 0, 0
    with zipfile.ZipFile(archive) as container:
        with container.open("ml-latest-small/ratings.csv") as ratings:
            for user, item, rating, timestamp in csv.reader(io.TextIOWrapper(ratings, encoding="utf-8")):
                if user == "userId":
                    continue
                user, item, timestamp = int(user), int(item), int(timestamp)
                positive = float(rating) >= 4
                if timestamp < BOUNDARY:
                    before += 1
                    training[user].append((timestamp, item, positive))
                    if positive:
                        positive_item_users[item].add(user)
                else:
                    after += 1
                    if positive:
                        future[user].add(item)

    popularity = sorted(positive_item_users, key=lambda item: (-len(positive_item_users[item]), item))
    proof = {method: [[0, 0] for _ in CUTOFFS] for method in ("popular", "personal")}
    eligible, future_positives = 0, 0
    for user, rows in training.items():
        liked = [(timestamp, item) for timestamp, item, high in rows if high]
        seen = {item for _, item, _ in rows}
        heldout = (future[user] - seen) & positive_item_users.keys()
        if len(liked) < 5 or not heldout:
            continue
        eligible += 1
        future_positives += len(heldout)
        recent = [positive_item_users[item] for _, item in sorted(liked, reverse=True)[:5]]
        candidates = [item for item in popularity if item not in seen]

        def affinity(item):
            past = positive_item_users[item]
            return max(Fraction(len(past & ref), len(past | ref)) for ref in recent)

        ranked = sorted(candidates, key=lambda item: (-affinity(item), -len(positive_item_users[item]), item))
        for method, ordering in (("popular", candidates), ("personal", ranked)):
            for index, limit in enumerate(CUTOFFS):
                n = len(heldout & set(ordering[:limit]))
                proof[method][index][0] += n
                proof[method][index][1] += n > 0
    return {"before": before, "after": after, "users": eligible, "positives": future_positives, "top": proof}


if __name__ == "__main__":
    print(json.dumps(check(Path(sys.argv[1])), separators=(",", ":")))
