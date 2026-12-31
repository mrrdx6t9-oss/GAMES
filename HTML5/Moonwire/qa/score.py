"""Original MIDI arrangements for Moonwire — notation only, no PCM synthesis.
FluidSynth's official MIDI file player/file renderer renders sampled instruments offline.
Run with Debian libfluidsynth3, timgm6mb-soundfont and ffmpeg.
"""
from pathlib import Path
import struct, subprocess, ctypes as C, shutil
ROOT=Path(__file__).resolve().parents[1]; ASSETS=ROOT/'assets'/'audio'; SCORES=ROOT/'qa'/'scores'; ASSETS.mkdir(parents=True,exist_ok=True); SCORES.mkdir(exist_ok=True)
PPQ=480; BPM=112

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
# Original 'Nocturnal Bearings' — 16 bars, electric piano and marimba, restrained jazz.
chords=[(45,52,55,60),(48,55,59,62),(43,50,53,58),(46,53,57,60),(45,52,55,59),(50,57,60,65),(47,54,57,62),(48,55,59,64),(41,48,52,55),(43,50,53,57),(45,52,55,60),(48,55,62,65),(46,53,57,62),(43,50,55,58),(40,47,51,55),(45,52,55,60)]
melodies=[[(.5,72,.6),(1.5,69,.9),(3,67,.7)],[(0,71,.75),(1.25,74,.6),(2.5,76,.9)],[(.25,70,1.2),(2,67,.6),(3,65,.5)],[(.5,69,.7),(1.75,72,.8),(3,74,.5)],[(0,71,1.3),(2,67,.7),(3.25,64,.5)],[(.5,77,.6),(1.5,74,.9),(3,72,.7)],[(0,74,1),(1.5,69,.65),(2.75,66,.8)],[(.75,71,.7),(2,76,.75),(3.1,74,.5)],[(.25,67,.6),(1.25,69,.7),(2.5,72,1)],[(.5,70,.8),(2,65,.75),(3,67,.6)],[(0,72,.9),(1.75,76,.7),(3,74,.5)],[(.25,77,.6),(1.5,74,.75),(2.75,71,.7)],[(0,69,1),(1.5,74,.75),(3,77,.5)],[(.5,70,.6),(1.5,74,.75),(3,67,.7)],[(0,68,.9),(1.5,71,.6),(2.5,67,.7)],[(0,69,1.8),(2.5,72,.6),(3.4,69,.4)]]
ev=[]
for i,c in enumerate(chords):
 t=i*4
 for at,v in [(0,50),(1.5,39),(2.75,45)]:
  for k,n in enumerate(c[1:]):note(ev,t+at+.038*k,0,n+12,.6,v)
 note(ev,t,2,c[0],1.4,54);note(ev,t+2,2,c[1]-12,1.5,44)
 for j,(s,n,d) in enumerate(melodies[i]):note(ev,t+s,1,n,d,52+(j%2)*4)
 for at in [0.75,1.75,3.25]:note(ev,t+at,3,42,.1,34)
files=[midi('music',ev,{0:4,1:12,2:33,3:115},64)]
for name,notes,patches,beats in [
 ('dispatch',[(0,0,67,.18,65),(.16,1,72,.34,64)],{0:12,1:11},.9),
 ('secured',[(0,0,73,.25,65),(.16,0,78,.25,67),(.36,1,81,.42,59)],{0:11,1:9},1.4),
 ('complete',[(0,0,57,1.25,54),(.25,0,64,1.4,60),(.6,1,76,1.4,64),(.85,1,81,1.25,57),(0,2,45,2,49)],{0:4,1:12,2:33},3.8),
 ('ui',[(0,0,60,.12,50),(.1,1,64,.16,49)],{0:115,1:4},.65),
 ('miss',[(0,0,55,.16,60),(.18,0,51,.24,52)],{0:11},.82)]:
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
 else:duration={'dispatch':.58,'secured':.86,'complete':2.25,'ui':.45,'miss':.54}[midi_path.stem];fade=max(.2,duration-.15)
 gain={'music':10,'dispatch':10,'secured':10,'complete':10,'ui':10,'miss':10}[midi_path.stem]
 subprocess.run(['ffmpeg','-y','-loglevel','error','-i',str(wav),'-t',str(duration),'-af',f'volume={gain}dB,afade=t=out:st={fade}:d={duration-fade}', '-c:a','libmp3lame','-b:a','96k',str(out)],check=True);wav.unlink();print(out.name,out.stat().st_size,flush=True)
shutil.copy('/usr/share/doc/timgm6mb-soundfont/copyright',ASSETS/'TimGM6mb-NOTICE.txt');shutil.copy('/usr/share/common-licenses/GPL-2',ASSETS/'GPL-2.txt')
