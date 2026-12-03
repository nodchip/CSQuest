"""Extract the fixed hourly teaching slice from UCI's attributed ZIP archive."""

import csv
import hashlib
import io
import json
import sys
import zipfile
from collections import defaultdict
from datetime import datetime, timedelta
from pathlib import Path

ZIP_SHA256 = "9f84b46ade8a2d8e1286ec4b2b6c2987a45a755c59f263be3b3b3d10dfbda3ff"
DESTINATION = Path(__file__).resolve().parents[1] / "src" / "workshop-household-power-data.js"


def extract(archive):
    if hashlib.sha256(archive.read_bytes()).hexdigest() != ZIP_SHA256:
        raise ValueError("Archive checksum differs from UCI source")
    counts = defaultdict(lambda: [0, 0])
    hours = defaultdict(lambda: [0, 0])
    examples = defaultdict(list)
    with zipfile.ZipFile(archive) as container:
        with container.open("household_power_consumption.txt") as data:
            for row in csv.DictReader(io.TextIOWrapper(data, encoding="ascii"), delimiter=";"):
                day, month, year = (int(value) for value in row["Date"].split("/"))
                value = row["Global_active_power"]
                magnitude = None if value in ("?", "") else int(value.replace(".", ""))
                for key in ("all", f"{year:04d}-{month:02d}"):
                    summary = counts[key]
                    summary[0] += 1
                    summary[1] += magnitude is None
                if year != 2010 or month not in (5, 6, 7, 8):
                    continue
                hour, minute, _ = (int(value) for value in row["Time"].split(":"))
                if (month, day) >= (5, 25) and month <= 7:
                    key = datetime(year, month, day, hour).isoformat(timespec="hours")
                    if magnitude is not None:
                        hours[key][0] += magnitude
                        hours[key][1] += 1
                if (month, day, hour) in ((7, 1, 0), (7, 15, 14), (8, 17, 21)):
                    key = datetime(year, month, day, hour).isoformat(timespec="hours")
                    examples[key].append((minute, magnitude))

    start = datetime(2010, 5, 25)
    end = datetime(2010, 8, 1)
    duration = (end - start).days * 24
    means = []
    for index in range(duration):
        key = (start + timedelta(hours=index)).isoformat(timespec="hours")
        total, seen = hours[key]
        means.append(total if seen == 60 else None)
    return means, dict(examples), {key: counts[key] for key in ("all", "2010-07", "2010-08")}


def main():
    destination = DESTINATION
    if len(sys.argv) > 2:
        destination = Path(sys.argv[2])
    means, examples, counts = extract(Path(sys.argv[1]))
    content = [
        "/*! Individual Household Electric Power Consumption, Hebrail & Berard (2006), UCI."
        " https://doi.org/10.24432/C58K54 - CC BY 4.0 https://creativecommons.org/licenses/by/4.0/ */",
        "// Hourly sums of 60 minute-averaged watt readings, starting 25 May 2010 at midnight.",
        "export const householdPowerSums = [",
        *("  " + ",".join("null" if value is None else str(value) for value in means[i:i + 24]) + ","
            for i in range(0, len(means), 24)),
        "];",
        "export const householdPowerMinutes = " + json.dumps(examples, separators=(",", ":")) + ";",
        "export const householdPowerCoverage = " + json.dumps(counts, separators=(",", ":")) + ";",
    ]
    destination.write_text("\n".join(content) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
