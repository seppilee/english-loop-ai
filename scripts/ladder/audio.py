"""Generate static US-English MP3 files from original ladder lesson text.
Run: node --import tsx scripts/ladder/clips.mjs | python scripts/ladder/audio.py MODEL_DIR
Uses the same Kokoro af_heart voice as existing vocabulary lessons."""
import json, sys, subprocess, wave, os
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
import numpy as np
import onnxruntime as ort
from kokoro_onnx import Kokoro
model=Path(sys.argv[1])
root=Path(os.environ.get('LADDER_AUDIO_OUT',str(Path(__file__).resolve().parents[2]/'public'/'audio'/'ladder'/'v1')))
opts=ort.SessionOptions()
opts.intra_op_num_threads=2
opts.inter_op_num_threads=1
sess=ort.InferenceSession(str(model/'kokoro-v1.0.onnx'),sess_options=opts,providers=['CPUExecutionProvider'])
kokoro=Kokoro.from_session(sess,str(model/'voices-v1.0.bin'))
jobs=json.load(sys.stdin)
def make(job):
    target=root/job['id']/(job['clip']+'.mp3')
    if '--force' not in sys.argv and target.exists() and target.stat().st_size>1000:return
    target.parent.mkdir(parents=True,exist_ok=True)
    arr,rate=kokoro.create(job['text'],voice='af_heart',speed=.9,lang='en-us')
    samples=(np.clip(arr,-1,1)*32767).astype('<i2').tobytes()
    temp=target.with_suffix('.tmp.mp3')
    subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-f','s16le','-ar',str(rate),'-ac','1','-i','pipe:0','-af','loudnorm=I=-18:TP=-2:LRA=7,aresample=24000,adelay=60,apad=pad_dur=0.15','-ac','1','-b:a','64k',str(temp)],input=samples,check=True)
    temp.rename(target)
with ThreadPoolExecutor(4) as pool:
    for i,_ in enumerate(pool.map(make,jobs),1):
        if i%20==0 or i==len(jobs): print(f'{i}/{len(jobs)}',flush=True)
