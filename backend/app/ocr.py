import ssl

import easyocr


ssl._create_default_https_context = ssl._create_unverified_context

reader = easyocr.Reader(["pt", "en"], gpu=True)


def extract_text(image_bytes):
    try:
        results = reader.readtext(image_bytes, detail=0, paragraph=False)
        return "\n".join(results)
    except Exception as exc:
        print(f"OCR processing failed: {exc}")
        return ""
