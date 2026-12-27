"""Original MIDI arrangements for Kite Current — notation only, no PCM synthesis.
FluidSynth's official MIDI file player/file renderer renders sampled instruments offline.
Run with Debian libfluidsynth3, timgm6mb-soundfont and ffmpeg.
"""
from pathlib import Path
import struct, subprocess, ctypes as C, shutil
ROOT=Path(__file__).resolve().parents[1]; ASSETS=ROOT/'assets'/'audio'; SCORES=ROOT/'qa'/'scores'; ASSETS.mkdir(parents=True,exist_ok=True); SCORES.mkdir(exist_ok=True)
PPQ=480; BPM=108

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
# "Wind over folded paper": a new 16-bar 6/8-feeling theme, picked guitar,
# light flute phrases, vibraphone counterpoint and acoustic bass. No outside melody.
chords=[(50,57,62,66),(47,54,59,62),(43,50,55,59),(45,52,57,61),(50,57,62,66),(52,59,64,67),(43,50,55,59),(45,52,57,64),(54,61,66,69),(47,54,59,62),(43,50,55,59),(50,57,62,66),(52,59,64,67),(55,62,67,71),(45,52,57,61),(50,57,62,66)]
phrases=[[(.5,74,.72),(1.5,78,.45),(2,81,.9)],[(0,78,.7),(1,76,.45),(2,74,.72)],[(.25,71,.5),(1,74,.65),(2,79,.86)],[(0,76,.7),(1.5,73,.5),(2.25,76,.4)],[(.25,74,.7),(1.25,81,.5),(2,83,.8)],[(0,79,.45),(1,76,.85),(2.25,74,.45)],[(.5,71,.6),(1.5,74,.5),(2,79,.8)],[(0,76,.65),(1,73,.65),(2.25,69,.5)],[(.25,78,.5),(1,81,.6),(2,85,.85)],[(0,83,.7),(1.25,78,.5),(2,74,.8)],[(0,79,.8),(1.5,74,.45),(2.25,71,.55)],[(.5,74,.6),(1.5,78,.6),(2.25,81,.5)],[(0,76,.7),(1.25,79,.45),(2,83,.7)],[(0,83,.4),(1,79,.6),(2,74,.7)],[(0,76,.6),(1.5,73,.55),(2.25,69,.5)],[(0,74,1.1),(2,78,.45)]]
ev=[]
for i,c in enumerate(chords):
 t=i*3
 for j,n in enumerate([c[0]+12,c[1]+12,c[2]+12,c[3]+12,c[1]+12,c[2]+12]):note(ev,t+j*.5,0,n,.42,54+(j%2)*5)
 note(ev,t,3,c[0]-12,1.25,54);note(ev,t+1.5,3,c[1]-12,1.0,43)
 for k,(s,n,d) in enumerate(phrases[i]):note(ev,t+s,1,n,d,57+(k%2)*4)
 if i%2==1:note(ev,t+2.4,2,c[2]+12,.45,47)
files=[midi('music',ev,{0:24,1:73,2:11,3:32},48.0)]
# Distinct recorded-instrument transients: mallet pass, gold shimmer, wood miss,
# warm cadence and short UI woodblock. These are composed MIDI cues, not beeps.
for name,notes,patches,beats in [
 ('pass',[(0,0,76,.18,78),(.16,1,81,.33,62)],{0:12,1:11},1.2),
 ('gold',[(0,0,74,.3,72),(.14,0,81,.4,70),(.29,1,88,.55,54)],{0:11,1:9},1.5),
 ('miss',[(0,0,53,.17,65),(.12,1,50,.3,48)],{0:115,1:24},1.1),
 ('complete',[(0,0,62,.8,64),(.22,0,66,.8,66),(.44,0,69,.85,67),(.66,1,74,1.3,70),(0,2,50,1.5,48)],{0:24,1:11,2:32},3.5),
 ('ui',[(0,0,69,.11,65),(.06,1,76,.1,39)],{0:115,1:12},.65)]:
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
 else:duration={'pass':.67,'gold':.91,'miss':.62,'complete':2.1,'ui':.36}[midi_path.stem];fade=max(.2,duration-.15)
 gain={'music':15,'pass':18,'gold':14,'miss':17,'complete':14,'ui':17}[midi_path.stem]
 subprocess.run(['ffmpeg','-y','-loglevel','error','-i',str(wav),'-t',str(duration),'-af',f'volume={gain}dB,afade=t=out:st={fade}:d={duration-fade}', '-c:a','libmp3lame','-b:a','96k',str(out)],check=True);wav.unlink();print(out.name,out.stat().st_size,flush=True)
shutil.copy('/usr/share/doc/timgm6mb-soundfont/copyright',ASSETS/'TimGM6mb-NOTICE.txt');shutil.copy('/usr/share/common-licenses/GPL-2',ASSETS/'GPL-2.txt')
