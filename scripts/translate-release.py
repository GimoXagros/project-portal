"""Offline Argos translation of public release excerpts. No API keys or remote inference."""
import hashlib
import json
import os
from pathlib import Path
import sys
import urllib.request
from urllib.error import URLError
import zipfile

import ctranslate2
import sentencepiece

CHECKSUMS = {
    "en_ko": "e03d8e65e6d44525ec5808c3409fcf8728c76c2c76925372b6d3dc3278de17fc",
    "ko_en": "6da8f3db6ca40f42b1875570a1c06856f6e17c7ef62845d85de217ba548c1471",
}


def translate(pair, lines):
    root = Path(os.environ["PORTAL_TRANSLATIONS"])
    root.mkdir(parents=True, exist_ok=True)
    archive = root / (pair + ".zip")
    if not archive.exists():
        sources = (
            f"https://argos-net.com/v1/translate-{pair}-1_1.argosmodel",
            f"https://huggingface.co/shethjenil/argostranslate/resolve/dbf229d6675e9ea11aeeb364a8d55fc81418d531/translate-{pair}.argosmodel",
        )
        for source in sources:
            try:
                with urllib.request.urlopen(source, timeout=60) as response:
                    data = response.read(160_000_000)
            except (URLError, TimeoutError):
                continue
            if hashlib.sha256(data).hexdigest() == CHECKSUMS[pair]:
                archive.write_bytes(data)
                break
        else:
            raise ValueError("Could not retrieve verified translation package for " + pair)
    if hashlib.sha256(archive.read_bytes()).hexdigest() != CHECKSUMS[pair]:
        raise ValueError("Translation package checksum mismatch")
    with zipfile.ZipFile(archive) as package:
        for member in ("sentencepiece.model", "model/model.bin", "model/shared_vocabulary.txt"):
            package.extract(pair + "/" + member, root)
    os.chdir(root / pair)
    tokenizer = sentencepiece.SentencePieceProcessor(model_file="sentencepiece.model")
    translator = ctranslate2.Translator("model", device="cpu", compute_type="int8")
    tokens = [tokenizer.encode(line, out_type=str) for line in lines]
    results = translator.translate_batch(tokens, beam_size=4, max_decoding_length=160, no_repeat_ngram_size=4)
    return [tokenizer.decode(result.hypotheses[0]).strip() for result in results]


if __name__ == "__main__":
    request = json.load(sys.stdin)
    print(json.dumps(translate(request["pair"], request["lines"])))
