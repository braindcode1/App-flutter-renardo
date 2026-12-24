"""Mixe la voix (un clip par scène) et la musique, puis assemble : python3 son.py <dossier brochure> <vidéo muette> <sortie.mp4>"""
import json, subprocess, sys
B, V, O = sys.argv[1:4]; s = json.load(open(B + '/script.json')); s = s if isinstance(s, list) else s['scenes']; M = B + '/../../enfants/assets/musique/aventure.mp3'
t = 0; e = []; f = []
for i, x in enumerate(s): e += ['-i', f"{B}/voix/{x['id']}.wav"]; f.append(f"[{i}:a]adelay={round((t + .12) * 1000)}:all=1[v{i}]"); t += x['duree'] + .35
t += .8; n = len(s)
g = ';'.join(f) + ';' + ''.join(f'[v{i}]' for i in range(n)) + f"amix={n}:normalize=0:duration=longest,apad=whole_dur={t},asplit[a][k];[{n}:a]aformat=channel_layouts=mono,aresample=44100,loudnorm=I=-31:TP=-6,aresample=44100,atrim=0:{t},afade=in:d=0.6,afade=out:st={t - 2.2}:d=2.2[m];[m][k]sidechaincompress=threshold=0.03:ratio=3:attack=30:release=500[d];[a][d]amix=2:normalize=0,alimiter=limit=0.75:level=0[z]"
subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', *e, '-stream_loop', '-1', '-i', M, '-filter_complex', g, '-map', '[z]', '-t', str(t), '-ac', '1', '-ar', '44100', B + '/tmp/son.wav'], check=True)
if V != '-': subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-i', V, '-i', B + '/tmp/son.wav', '-c:v', 'libx264', '-profile:v', 'high', '-preset', 'slow', '-tune', 'animation', '-crf', '27', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-ac', '1', '-b:a', '80k', '-movflags', '+faststart', '-shortest', O], check=True)
