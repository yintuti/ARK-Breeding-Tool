import re


def clean_number(raw_value: str) -> float:
    if not raw_value:
        return 0.0

    if "," in raw_value and "." in raw_value:
        raw_value = raw_value.replace(",", "")
    elif "," in raw_value:
        raw_value = raw_value.replace(",", ".")

    try:
        cleaned = re.sub(r"[^\d.]", "", raw_value)
        return float(cleaned)
    except ValueError:
        return 0.0


def find_stat_value(line: str) -> float | None:
    numbers = re.findall(r"\d+(?:[.,]\d+)*", line)
    if not numbers:
        return None

    if "/" in line and len(numbers) >= 2:
        current, maximum = numbers[-2:]
        current_value = clean_number(current)
        maximum_value = clean_number(maximum)
        # OCR can drop the decimal separator in the maximum (400.3 -> 4003).
        if (
            ("." in current or "," in current)
            and "." not in maximum
            and "," not in maximum
            and current_value > 0
            and 9 <= maximum_value / current_value <= 11
        ):
            return current_value
        return maximum_value
    return clean_number(numbers[0])


def parse_attributes(text) -> dict:
    if isinstance(text, str):
        lines = text.split("\n")
    else:
        lines = text

    lines = [str(line).upper() for line in lines]

    stats = {
        "health": None,
        "stamina": None,
        "oxygen": None,
        "food": None,
        "weight": None,
        "damage": None,
        "speed": None,
        "torpor": None,
    }

    stat_patterns = {
        "health": r"(?:VIDA|SA.DE|HEALTH)",
        "stamina": r"(?:ESTAMINA|STAMINA)",
        "oxygen": r"(?:OXIG.NIO|OXYGEN)",
        "food": r"(?:COMIDA|FOOD)",
        "weight": r"(?:PESO|WEIGHT)",
        "damage": r"(?:DANO|DAMAGE)",
        "speed": r"(?:VELOCIDADE|SPEED)",
        "torpor": r"(?:TORPOR|TORPIDITY)",
    }

    for index, line in enumerate(lines):
        for stat_key, pattern in stat_patterns.items():
            if stats[stat_key] is None and re.search(pattern, line):
                value = find_stat_value(line)
                if value is None and index + 1 < len(lines):
                    next_line = lines[index + 1]
                    if not any(re.search(other_pattern, next_line) for other_pattern in stat_patterns.values()):
                        value = find_stat_value(next_line)
                if value is not None:
                    stats[stat_key] = value

    return stats
