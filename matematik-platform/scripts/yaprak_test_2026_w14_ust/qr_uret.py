#!/usr/bin/env python3
"""e-Okul Optik QR karekod üretici (yaprak_uret.py v2 protokolü ile tam uyumlu)."""
from __future__ import annotations

import argparse
import base64
import hashlib
import json
from pathlib import Path
import qrcode


def build_qr_png(
    output_path: str | Path,
    *,
    grade: int,
    week: int,
    test_no: int,
    topic: str,
    keys: list[str],
    kazanimlar: list[str],
) -> None:
    if len(keys) != 12 or any(k not in ("A", "B", "C", "D") for k in keys):
        raise ValueError(f"12 adet A-D cevap anahtarı gerekli, gelen: {keys}")
    test_id = f"{grade}-mat-2026-w{week}-t{test_no}"
    payload = {
        "app": "e-okul",
        "type": "leaf-test",
        "v": 2,
        "testId": test_id,
        "grade": grade,
        "week": week,
        "qCount": 12,
        "topic": topic,
        "kaz": kazanimlar,
    }
    keys_bytes = "".join(keys).encode("ascii")
    seed = ("sinif-defterim/leaf-v2:" + test_id).encode("utf-8")
    block = hashlib.sha256(seed).digest()
    stream = bytearray()
    while len(stream) < len(keys_bytes):
        stream.extend(block)
        block = hashlib.sha256(block).digest()
    xor_bytes = bytes(b ^ s for b, s in zip(keys_bytes, stream))
    payload["k"] = base64.urlsafe_b64encode(xor_bytes).rstrip(b"=").decode("ascii")

    payload_json = json.dumps(payload, ensure_ascii=False, separators=(",", ":"))
    encoded = base64.urlsafe_b64encode(payload_json.encode("utf-8")).rstrip(b"=").decode("ascii")
    qr = qrcode.QRCode(
        error_correction=qrcode.constants.ERROR_CORRECT_M,
        box_size=8,
        border=2,
    )
    qr.add_data("https://e-okul-one.vercel.app/yaprak-test?qr=" + encoded)
    qr.make(fit=True)
    out = Path(output_path)
    out.parent.mkdir(parents=True, exist_ok=True)
    qr.make_image(fill_color="black", back_color="white").save(str(out))


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--out", required=True)
    parser.add_argument("--grade", type=int, required=True)
    parser.add_argument("--week", type=int, default=13)
    parser.add_argument("--test", type=int, default=1)
    parser.add_argument("--topic", required=True)
    parser.add_argument("--keys", required=True, help="Virgülle ayrılmış 12 şık: A,B,C,...")
    parser.add_argument("--kaz", required=True, help="Virgülle ayrılmış kazanım kodları")
    args = parser.parse_args()
    keys = [x.strip().upper() for x in args.keys.split(",") if x.strip()]
    kaz_raw = [x.strip() for x in args.kaz.split(",") if x.strip()]
    kaz = kaz_raw * 12 if len(kaz_raw) == 1 else kaz_raw
    build_qr_png(
        args.out,
        grade=args.grade,
        week=args.week,
        test_no=args.test,
        topic=args.topic,
        keys=keys,
        kazanimlar=kaz,
    )


if __name__ == "__main__":
    main()
