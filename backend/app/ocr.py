from io import BytesIO
from pathlib import Path
from shutil import which

from PIL import Image
import pytesseract

from app.services import find_stat_value


TESSERACT_WINDOWS_PATH = Path(r"C:\Program Files\Tesseract-OCR\tesseract.exe")
if which("tesseract") is None and TESSERACT_WINDOWS_PATH.exists():
    pytesseract.pytesseract.tesseract_cmd = str(TESSERACT_WINDOWS_PATH)


def extract_text(image_bytes):
    try:
        with Image.open(BytesIO(image_bytes)) as image:
            return pytesseract.image_to_string(image, lang="por+eng")
    except Exception as exc:
        print(f"OCR processing failed: {exc}")
        return ""


def repair_panel_stats(image_bytes, stats):
    """Check doubtful values with a focused OCR pass on a cropped stats panel."""
    with Image.open(BytesIO(image_bytes)) as image:
        width, height = image.size
        if not (350 <= width <= 650 and 300 <= height <= 550 and 1.1 <= width / height <= 1.4):
            return stats

        for row, field in ((0, "health"), (3, "food"), (4, "weight"), (5, "damage"), (7, "torpor")):
            top = int(height * (0.034 + row / 8))
            box = (int(width * 0.58), top, int(width * 0.89), int(top + height * 0.112))
            region = image.crop(box)
            region = region.resize((region.width * 4, region.height * 4))
            focused_text = pytesseract.image_to_string(
                region,
                config="--psm 7 -c tessedit_char_whitelist=0123456789./%",
            )
            focused_value = find_stat_value(focused_text)
            if focused_value is None:
                continue

            current_value = stats[field]
            if current_value is None:
                stats[field] = focused_value
            elif focused_value > 0 and 9 <= current_value / focused_value <= 11:
                stats[field] = focused_value
            elif field == "food" and current_value < focused_value <= current_value * 1.02:
                stats[field] = focused_value

    return stats
