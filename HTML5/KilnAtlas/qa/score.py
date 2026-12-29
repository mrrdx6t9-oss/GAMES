"""Original MIDI arrangements for Kiln Atlas — notation only, no PCM synthesis.
FluidSynth's official MIDI file player/file renderer renders sampled instruments offline.
Run with Debian libfluidsynth3, timgm6mb-soundfont and ffmpeg.
"""
from pathlib import Path
import struct, subprocess, ctypes as C, shutil
ROOT=Path(__file__).resolve().parents[1]; ASSETS=ROOT/'assets'/'audio'; SCORES=ROOT/'qa'/'scores'; ASSETS.mkdir(parents=True,exist_ok=True); SCORES.mkdir(exist_ok=True)
PPQ=480; BPM=94

def vlq(n):
 a=[n&127]; n>>=7
 while n:a.append((n&127)|128);n>>=7
 return bytes(a[::-1])
def note(events,t,ch,p,d,v):
 events.append((round(t*PPQ),1,bytes([0x90|ch,p,v])));events.append((round((t+d)*PPQ),0,bytes([0x80|ch,p,0])))
def midi(name,events,programs,length,bpm=BPM):
 tempo=round(60_000_000/bpm);ev=[(0,-3,b'\xff\x51\x03'+tempo.to_bytes(3,'big'))]
 for ch,pr in programs.items():
  ev.extend([(0,-2,bytes([0xc0|ch,pr])),(0,-1,bytes([0xb0|ch,7,94])),(0,-1,bytes([0xb0|ch,10,[51,78,64,42][ch%4]])),(0,-1,bytes([0xb0|ch,91,32]))])
 ev+=events;ev.append((round(length*PPQ),3,b'\xff\x2f\x00')); data=b'';last=0
 for t,priority,msg in sorted(ev,key=lambda x:(x[0],x[1])):data+=vlq(t-last)+msg;last=t
 f=SCORES/(name+'.mid');f.write_bytes(b'MThd'+struct.pack('>IHHH',6,0,1,PPQ)+b'MTrk'+struct.pack('>I',len(data))+data);return f
# Original 'Glaze at Dusk' — composed for this project, 16 bars of 4/4.
# Felt-like piano, marimba, cello and harp; distinct workshop cues.
chords=[(48,55,60,63),(44,51,56,60),(51,58,63,67),(46,53,58,62),(48,55,60,63),(53,60,65,68),(44,51,56,63),(43,50,55,62),(51,58,63,67),(46,53,58,62),(53,60,65,68),(48,55,60,63),(44,51,56,60),(43,50,55,59),(48,55,60,63),(48,55,60,67)]
phrases=[[(0,67,.85),(1.5,63,.65),(2.5,65,.5),(3.25,67,.6)],[(.5,68,.75),(1.5,67,.65),(3,63,.8)],[(0,70,1.2),(2,67,.55),(3,63,.8)],[(.5,65,.6),(1.75,62,.75),(3,65,.6)],[(0,72,.9),(1.5,70,.65),(2.75,67,.7)],[(0,68,.8),(1.5,65,.8),(3,63,.7)],[(.5,67,.8),(1.75,63,.65),(3,60,.7)],[(0,62,.7),(1.5,65,.6),(3,67,.8)],[(0,75,1.1),(2,70,.7),(3.25,67,.55)],[(.5,70,.7),(1.5,65,.65),(3,62,.8)],[(0,68,.8),(1.5,72,.8),(3,70,.6)],[(0,67,1),(2,63,.7),(3,60,.7)],[(.5,63,.6),(1.5,68,.8),(3,67,.7)],[(0,65,.75),(1.25,62,.6),(2.5,59,1.0)],[(0,60,.9),(1.5,63,.6),(2.5,67,.9)],[(0,72,1.5),(2.5,67,.65)]]
ev=[]
for i,c in enumerate(chords):
 t=i*4
 for j,n in enumerate([c[0]+12,c[2]+12,c[1]+12,c[3]+12,c[2]+12,c[1]+12]):
  note(ev,t+[0,.75,1.5,2.25,3,3.5][j],0,n,.6,49+(j%3)*4)
 note(ev,t,2,c[0],1.9,47);note(ev,t+2,2,c[1]-12,1.7,40)
 for k,(s,n,d) in enumerate(phrases[i]):note(ev,t+s,1,n,d,58+(k%2)*3)
 if i%2==0:note(ev,t+3.25,3,c[3]+12,.65,43)
files=[midi('music',ev,{0:0,1:12,2:42,3:46},64)]
for name,notes,patches,beats in [
 ('turn',[(0,0,55,.14,72),(.12,1,60,.22,49)],{0:115,1:12},.9),
 ('match',[(0,0,72,.25,71),(.19,0,75,.28,66),(.35,1,79,.32,55)],{0:12,1:10},1.3),
 ('finish',[(0,0,60,.85,62),(.22,0,67,.85,65),(.45,0,72,1.05,70),(.72,1,75,1.4,66),(0,2,48,1.9,48)],{0:46,1:10,2:42},3.2),
 ('ui',[(0,0,66,.14,64),(.08,1,72,.14,37)],{0:115,1:12},.65)]:
 a=[]
 for t,ch,n,d,v in notes:note(a,t,ch,n,d,v)
 files.append(midi(name,a,patches,beats))
# FluidSynth is a separate open-source audio tool. Its MIDI-file renderer writes
# WAV from licensed recorded instrument samples; this script does not create waveforms.
lib=C.CDLL('libfluidsynth.so.3'); P=C.c_void_p; I=C.c_int; S=C.c_char_p; D=C.c_double

def api(n,r,*a): f=getattr(lib,n);f.restype=r;f.argtypes=a;return f
ns=api('new_fluid_settings',P);ss=api('fluid_settings_setstr',I,P,S,S);sn=api('fluid_settings_setnum',I,P,S,D);ni=api('fluid_settings_setint',I,P,S,I)
sy=api('new_fluid_synth',P,P);sf=api('fluid_synth_sfload',I,P,S,I);pl=api('new_fluid_player',P,P);add=api('fluid_player_add',I,P,S);play=api('fluid_player_play',I,P);status=api('fluid_player_get_status',I,P);rend=api('new_fluid_file_renderer',P,P);block=api('fluid_file_renderer_process_block',I,P)
for midi_path in files:
 wav=ASSETS/(midi_path.stem+'.wav');out=wav.with_suffix('.mp3');settings=ns();sn(settings,b'synth.sample-rate',44100);sn(settings,b'synth.gain',0.7);ss(settings,b'audio.file.name',str(wav).encode());ss(settings,b'player.timing-source',b'sample');ni(settings,b'player.reset-synth',0)
 synth=sy(settings);assert sf(synth,b'/usr/share/sounds/sf2/TimGM6mb.sf2',1)>=0;player=pl(synth);assert add(player,str(midi_path).encode())==0;assert play(player)==0;renderer=rend(synth);assert renderer
 blocks=0
 while status(player)==1:
  assert block(renderer)==0;blocks+=1
  assert blocks<50000
 for _ in range(400 if midi_path.stem=='music' else 200):assert block(renderer)==0
 api('delete_fluid_file_renderer',None,P)(renderer);api('delete_fluid_player',None,P)(player);api('delete_fluid_synth',None,P)(synth);api('delete_fluid_settings',None,P)(settings)
 # Trim renderer's fixed tail and fade; preserve cue transients and a smooth track ending.
 if midi_path.stem=='music':duration=64*60/BPM+.38;fade=duration-.32
 else:duration={'turn':.58,'match':.85,'finish':2.15,'ui':.4}[midi_path.stem];fade=max(.2,duration-.15)
 gain={'music':13,'turn':16,'match':14,'finish':14,'ui':14}[midi_path.stem]
 subprocess.run(['ffmpeg','-y','-loglevel','error','-i',str(wav),'-t',str(duration),'-af',f'volume={gain}dB,afade=t=out:st={fade}:d={duration-fade}', '-c:a','libmp3lame','-b:a','96k',str(out)],check=True);wav.unlink();print(out.name,out.stat().st_size,flush=True)
shutil.copy('/usr/share/doc/timgm6mb-soundfont/copyright',ASSETS/'TimGM6mb-NOTICE.txt');shutil.copy('/usr/share/common-licenses/GPL-2',ASSETS/'GPL-2.txt')
