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


def find_nearby_value(lines: list, current_index: int) -> float | None:
    search_limit = min(current_index + 3, len(lines))
    found_values = []

    for index in range(current_index, search_limit):
        line_text = lines[index]

        if re.search(r"\d", line_text):
            line_text = line_text.replace("O", "0").replace("o", "0")
            line_text = line_text.replace("l", "1").replace("I", "1")

        numbers = re.findall(r"[\d.,]+", line_text)

        if numbers:
            if "/" in line_text and len(numbers) >= 2:
                found_values.append(clean_number(numbers[-1]))
            else:
                found_values.append(clean_number(numbers[0]))

    if found_values:
        return found_values[-1]

    return None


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
                value = find_nearby_value(lines, index)
                if value is not None:
                    stats[stat_key] = value

    return stats
