"""Original MIDI arrangements for Tern Quay — notation only, no PCM synthesis.
FluidSynth's official MIDI file player/file renderer renders sampled instruments offline.
Run with Debian libfluidsynth3, timgm6mb-soundfont and ffmpeg.
"""
from pathlib import Path
import struct, subprocess, ctypes as C, shutil
ROOT=Path(__file__).resolve().parents[1]; ASSETS=ROOT/'assets'/'audio'; SCORES=ROOT/'qa'/'scores'; ASSETS.mkdir(parents=True,exist_ok=True); SCORES.mkdir(exist_ok=True)
PPQ=480; BPM=104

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
# Original 'Fairwater Morning' — 16 bars, independently composed for the harbour.
chords=[(50,57,62,66),(47,54,59,62),(43,50,55,59),(45,52,57,61),(50,57,62,66),(48,55,60,64),(43,50,55,62),(45,52,57,64),(47,54,59,62),(43,50,55,59),(50,57,62,66),(45,52,57,61),(43,50,55,59),(48,55,60,64),(45,52,57,61),(50,57,62,66)]
phrases=[[(0,74,.8),(1.25,69,.6),(2.5,71,.7),(3.5,74,.4)],[(.25,71,.9),(1.75,66,.7),(3,69,.7)],[(0,67,.8),(1,71,.5),(2.25,74,.7),(3.5,71,.4)],[(0,69,1.1),(2,73,.6),(3.25,76,.5)],[(0,78,1.1),(1.75,74,.6),(3,69,.8)],[(.5,72,.8),(2,67,.7),(3.25,64,.6)],[(0,71,.9),(1.25,67,.5),(2.5,66,.7),(3.5,67,.4)],[(0,69,1.4),(2.25,73,.5),(3.25,69,.6)],[(0,71,.7),(1.25,74,.7),(2.5,78,1.2)],[(0,79,.8),(1.25,74,.6),(2.5,71,.9)],[(.25,74,.9),(1.75,69,.7),(3,66,.7)],[(0,73,.9),(1.5,76,.5),(2.75,73,.8)],[(0,71,.8),(1.5,67,.6),(2.5,74,.8)],[(0,72,.8),(1.25,76,.6),(2.75,79,.8)],[(0,76,.9),(1.5,73,.55),(3,69,.65)],[(0,74,1.8),(2.5,66,.7),(3.5,69,.4)]]
ev=[]
for i,c in enumerate(chords):
 t=i*4
 for j,n in enumerate([c[0]+12,c[1]+12,c[2]+12,c[3]+12,c[1]+12,c[2]+12]):
  note(ev,t+[0,.66,1.5,2.25,3,3.5][j],0,n,.55,54+(j%3)*3)
 note(ev,t,2,c[0],1.6,49);note(ev,t+2,2,c[1]-12,1.5,43)
 for k,(s,n,d) in enumerate(phrases[i]):note(ev,t+s,1,n,d,61+(k%2)*3)
 if i%2:note(ev,t+2.75,3,c[2]+12,.75,43)
files=[midi('music',ev,{0:24,1:73,2:32,3:9},64)]
for name,notes,patches,beats in [
 ('dispatch',[(0,0,50,.15,72),(.15,1,66,.3,62)],{0:115,1:24},.9),
 ('secured',[(0,0,69,.24,65),(.2,0,74,.3,67),(.4,1,78,.4,57)],{0:11,1:9},1.4),
 ('complete',[(0,0,62,.8,60),(.25,0,69,.85,65),(.5,0,74,1.2,67),(.72,1,78,1.3,66),(0,2,50,1.8,48)],{0:24,1:73,2:32},3.4),
 ('ui',[(0,0,63,.14,59),(.09,1,69,.15,35)],{0:115,1:9},.65)]:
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
 else:duration={'dispatch':.62,'secured':.92,'complete':2.15,'ui':.4}[midi_path.stem];fade=max(.2,duration-.15)
 gain={'music':10,'dispatch':13,'secured':12,'complete':12,'ui':12}[midi_path.stem]
 subprocess.run(['ffmpeg','-y','-loglevel','error','-i',str(wav),'-t',str(duration),'-af',f'volume={gain}dB,afade=t=out:st={fade}:d={duration-fade}', '-c:a','libmp3lame','-b:a','96k',str(out)],check=True);wav.unlink();print(out.name,out.stat().st_size,flush=True)
shutil.copy('/usr/share/doc/timgm6mb-soundfont/copyright',ASSETS/'TimGM6mb-NOTICE.txt');shutil.copy('/usr/share/common-licenses/GPL-2',ASSETS/'GPL-2.txt')
