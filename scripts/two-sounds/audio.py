"""Generate the two-sound word MP3s with Kokoro-82M (voice af_heart), 24 kHz mono, 64 kbps.

  pip install kokoro-onnx soundfile      # plus kokoro-v1.0.onnx and voices-v1.0.bin
  python scripts/two-sounds/audio.py MODEL_DIR [--check]

Each target word is tagged @a or @b in lib/two-sounds.json. The tag picks the phonemes
below, because the phonemizer cannot reliably tell these homographs apart.
"""
import json, re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import soundfile as sf
from kokoro_onnx import Kokoro

IPA = {  # word: (a, b), in lib/two-sounds.json order
    'desert': ('dˈɛzɚt', 'dᵻzˈɜːt'), 'tear': ('tˈɪɹ', 'tˈɛɹ'),
    'wind': ('wˈɪnd', 'wˈaɪnd'), 'minute': ('mˈɪnɪt', 'maɪnˈuːt'),
    'content': ('kˈɑːntɛnt', 'kəntˈɛnt'), 'bow': ('bˈoʊ', 'bˈaʊ'),
    'wound': ('wˈuːnd', 'wˈaʊnd'), 'bass': ('bˈeɪs', 'bˈæs'),
    'resume': ('ɹˈɛzəmˌeɪ', 'ɹᵻzˈuːm'), 'dove': ('dˈʌv', 'dˈoʊv'),
}
TAGGED = re.compile(r'\b(' + '|'.join(IPA) + r')@([ab])', re.I)


def phonemes(kokoro, text):
    sounds = [IPA[m[1].lower()]['ab'.index(m[2])] for m in TAGGED.finditer(text)]
    said = kokoro.tokenizer.phonemize(TAGGED.sub('cabin', text), 'en-us')
    parts = said.split(kokoro.tokenizer.phonemize('cabin', 'en-us').strip())
    if not sounds or len(parts) != len(sounds) + 1:
        raise ValueError(f'Lost a tagged word: {text} -> {said}')
    return ''.join(a + b for a, b in zip(parts, sounds + ['']))


def main():
    models, root = Path(sys.argv[1]), Path(__file__).resolve().parents[2]
    kokoro = Kokoro(str(models / 'kokoro-v1.0.onnx'), str(models / 'voices-v1.0.bin'))
    jobs = []
    for item in json.loads((root / 'lib/two-sounds.json').read_text('utf8')):
        word, (a, b) = item['word'], item['sounds']
        clips = {'a': f'{word}@a', 'b': f'{word}@b', 'a-sentence': a['english'], 'b-sentence': b['english'],
                 'twist': item['twist']['english'], 'quiz': item['quiz']['english']}
        jobs += [(word, name, text, phonemes(kokoro, text)) for name, text in clips.items()]

    def clip(job):
        word, name, _, ipa = job
        audio, rate = kokoro.create(ipa, voice='af_heart', speed=.85 if name in 'ab' else .92, is_phonemes=True)
        target = root / 'public/audio/two-sounds/v1' / word / f'{name}.mp3'
        target.parent.mkdir(parents=True, exist_ok=True)
        wav = target.with_suffix('.wav')
        sf.write(wav, audio, rate)
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', wav, '-af',
                        'loudnorm=I=-18:TP=-2:LRA=7,aresample=24000,adelay=60,apad=pad_dur=0.15',
                        '-ac', '1', '-b:a', '64k', '-map_metadata', '-1', target], check=True)
        wav.unlink()

    if '--check' in sys.argv:
        for job in jobs:
            print(*job, sep='\t')
        return
    with ThreadPoolExecutor(2) as pool:
        list(pool.map(clip, jobs))
    print(f'Wrote {len(jobs)} clips')


main()
