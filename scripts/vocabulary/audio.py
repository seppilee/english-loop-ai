"""Generate lesson MP3s with Kokoro-82M (voice af_heart), 24 kHz mono, 64 kbps.

  pip install kokoro-onnx soundfile      # plus kokoro-v1.0.onnx and voices-v1.0.bin
  node scripts/vocabulary/clips.mjs | python scripts/vocabulary/audio.py MODEL_DIR [--check] [--out DIR]

Homographs are tagged in the lesson text (record@n / record@v). Each tag forces the
matching stress, because the phonemizer guesses noun or verb wrong in some sentences.
"""
import json, re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import soundfile as sf
from kokoro_onnx import Kokoro

IPA = {  # word: (noun, verb)
    'project': ('pɹˈɑːdʒɛkt', 'pɹədʒˈɛkt'), 'conduct': ('kˈɑːndʌkt', 'kəndˈʌkt'),
    'contract': ('kˈɑːntɹækt', 'kəntɹˈækt'), 'object': ('ˈɑːbdʒɛkt', 'əbdʒˈɛkt'),
    'present': ('pɹˈɛzənt', 'pɹɪzˈɛnt'), 'record': ('ɹˈɛkɚd', 'ɹᵻkˈɔːɹd'),
    'produce': ('pɹˈoʊduːs', 'pɹədˈuːs'), 'permit': ('pˈɜːmɪt', 'pɚmˈɪt'),
    'conflict': ('kˈɑːnflɪkt', 'kənflˈɪkt'), 'progress': ('pɹˈɑːɡɹɛs', 'pɹəɡɹˈɛs'),
}
WORD = re.compile(r'\b(' + '|'.join(IPA) + r')(s|es|ed|d|ted|ing|ting)?(@[nv])?(?![a-z])', re.I)


def phonemes(kokoro, text):
    """Phonemize around each homograph so its stress is exactly the tagged one."""
    tokens = []

    def swap(m):
        base, end, tag = m[1].lower(), m[2] or '', m[3]
        if not tag and (end in ('', 's') or (base == 'produce' and end == 's')):
            raise ValueError(f'Tag {m[0]!r} as @n or @v: {text}')
        ipa = IPA[base][0 if tag == '@n' else 1]
        voiceless = ipa[-1] in 'ptk'
        ends = {'': '', 'ing': 'ɪŋ', 'ting': 'ɪŋ',
                's': 'ᵻz' if ipa[-1] == 's' else 's' if voiceless else 'z', 'es': 'ᵻz',
                'ed': 't' if ipa[-1] == 's' else 'ᵻd', 'd': 't', 'ted': 'ᵻd'}
        tokens.append(ipa + ends[end])
        return 'cabin'  # placeholder ending in a consonant, so its sound never changes

    text = re.sub(r'\bJun\b', 'June', text)  # the Korean name, not "jun" as in "junk"
    said = kokoro.tokenizer.phonemize(WORD.sub(swap, text), 'en-us')
    placeholder = kokoro.tokenizer.phonemize('cabin', 'en-us').strip()
    parts = said.split(placeholder)
    if len(parts) != len(tokens) + 1:
        raise ValueError(f'Lost a homograph: {text} -> {said}')
    return ''.join(a + b for a, b in zip(parts, tokens + ['']))


def main():
    models, check = Path(sys.argv[1]), '--check' in sys.argv
    kokoro = Kokoro(str(models / 'kokoro-v1.0.onnx'), str(models / 'voices-v1.0.bin'))
    out = Path(__file__).resolve().parents[2] / 'public/audio/vocabulary/v1'
    if '--out' in sys.argv:
        out = Path(sys.argv[sys.argv.index('--out') + 1])

    def clip(job):
        word, name, text, ipa = job
        audio, rate = kokoro.create(ipa, voice='af_heart', speed=.85 if name.endswith('-word') else .92, is_phonemes=True)
        target = out / word / f'{name}.mp3'
        target.parent.mkdir(parents=True, exist_ok=True)
        wav = target.with_suffix('.wav')
        sf.write(wav, audio, rate)
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', wav, '-af',
                        'loudnorm=I=-18:TP=-2:LRA=7,aresample=24000,adelay=60,apad=pad_dur=0.15',
                        '-ac', '1', '-b:a', '64k', '-map_metadata', '-1', target], check=True)
        wav.unlink()

    jobs = [(word, name, text, phonemes(kokoro, text))
            for word, clips in json.load(sys.stdin).items() for name, text in clips.items()]
    if check:
        for word, name, text, ipa in jobs:
            print(f'{word}/{name}\t{text}\t{ipa}')
        return
    with ThreadPoolExecutor(2) as pool:
        list(pool.map(clip, jobs))
    print(f'Wrote {len(jobs)} clips to {out}')


main()
