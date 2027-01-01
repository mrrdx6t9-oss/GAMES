"""Original MIDI arrangements for Pressmarks — notation only, no PCM synthesis.
FluidSynth's official MIDI file player/file renderer renders sampled instruments offline.
Run with Debian libfluidsynth3, timgm6mb-soundfont and ffmpeg.
"""
from pathlib import Path
import struct, subprocess, ctypes as C, shutil
ROOT=Path(__file__).resolve().parents[1]; ASSETS=ROOT/'assets'/'audio'; SCORES=ROOT/'qa'/'scores'; ASSETS.mkdir(parents=True,exist_ok=True); SCORES.mkdir(exist_ok=True)
PPQ=480; BPM=96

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
# Original 'Paper & Ink' — twelve measures of light chamber accompaniment.
chords=[(48,55,60,64),(47,55,59,62),(45,52,57,60),(43,50,55,59),(41,48,53,57),(43,50,55,62),(48,55,60,67),(45,52,57,64),(50,57,62,65),(46,53,58,62),(43,50,55,59),(48,55,60,64)]
melodies=[[(0,76,.7),(1.25,72,.5),(2.5,74,1)],[(.5,71,.8),(2,67,.75),(3.25,69,.5)],[(0,72,1),(1.75,69,.6),(3,64,.7)],[(.5,67,.8),(2,71,.75),(3,74,.6)],[(0,77,.7),(1.5,76,.6),(2.75,72,.8)],[(.4,74,.7),(1.75,71,.7),(3,67,.7)],[(0,76,.9),(1.5,79,.6),(3,76,.6)],[(.6,72,.7),(2,69,.9),(3.2,64,.5)],[(0,77,.6),(1.25,74,.7),(2.8,69,.7)],[(.4,70,.7),(1.75,74,.6),(3,77,.6)],[(0,74,1),(1.75,71,.8),(3,67,.5)],[(0,72,1.2),(2,76,.8),(3.2,72,.4)]]
ev=[]
for i,c in enumerate(chords):
 t=i*4
 for at,v in [(0,53),(1.5,42),(2.5,47),(3.25,38)]:
  note(ev,t+at,0,c[1+(int(at*2)%3)],.48,v)
 note(ev,t,2,c[0],1.7,51);note(ev,t+2,2,c[1]-12,1.1,44)
 for j,(a,n,d) in enumerate(melodies[i]):note(ev,t+a,1,n,d,49+(j%2)*5)
files=[midi('music',ev,{0:24,1:68,2:45},48)]
for name,notes,patches,beats in [
 ('print',[(0,0,64,.18,65),(.16,1,72,.38,60)],{0:24,1:10},.9),
 ('stamp',[(0,0,67,.25,64),(.2,0,74,.46,63),(.38,1,79,.35,53)],{0:24,1:10},1.4),
 ('complete',[(0,0,60,1.2,56),(.25,0,67,1.1,55),(.6,1,76,1.1,64),(.85,1,84,.9,54),(0,2,48,1.8,47)],{0:24,1:68,2:45},3.8),
 ('ui',[(0,0,65,.12,47),(.1,1,67,.12,42)],{0:115,1:24},.65),
 ('miss',[(0,0,55,.16,57),(.18,0,53,.24,51)],{0:24},.82)]:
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
 if midi_path.stem=='music':duration=48*60/BPM+.38;fade=duration-.32
 else:duration={'print':.65,'stamp':.9,'complete':2.25,'ui':.45,'miss':.54}[midi_path.stem];fade=max(.2,duration-.15)
 gain={'music':10,'print':10,'stamp':10,'complete':10,'ui':10,'miss':10}[midi_path.stem]
 subprocess.run(['ffmpeg','-y','-loglevel','error','-i',str(wav),'-t',str(duration),'-af',f'volume={gain}dB,afade=t=out:st={fade}:d={duration-fade}', '-c:a','libmp3lame','-b:a','96k',str(out)],check=True);wav.unlink();print(out.name,out.stat().st_size,flush=True)
shutil.copy('/usr/share/doc/timgm6mb-soundfont/copyright',ASSETS/'TimGM6mb-NOTICE.txt');shutil.copy('/usr/share/common-licenses/GPL-2',ASSETS/'GPL-2.txt')
