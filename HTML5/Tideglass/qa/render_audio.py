"""Render an original score and sampled instrument sounds offline using FluidSynth.
Requires Debian's libfluidsynth3, timgm6mb-soundfont, and ffmpeg. No runtime synthesis.
"""
from ctypes import CDLL, c_void_p, c_char_p, c_int, c_double, c_short, POINTER
import wave, subprocess, os
from pathlib import Path
root=Path(__file__).resolve().parent.parent
lib=CDLL('libfluidsynth.so.3')
def fn(name, restype, *args):
    f=getattr(lib,name);f.restype=restype;f.argtypes=args;return f
new_settings=fn('new_fluid_settings',c_void_p)
setnum=fn('fluid_settings_setnum',c_int,c_void_p,c_char_p,c_double)
new_synth=fn('new_fluid_synth',c_void_p,c_void_p)
sfload=fn('fluid_synth_sfload',c_int,c_void_p,c_char_p,c_int)
program=fn('fluid_synth_program_change',c_int,c_void_p,c_int,c_int)
noteon=fn('fluid_synth_noteon',c_int,c_void_p,c_int,c_int,c_int)
noteoff=fn('fluid_synth_noteoff',c_int,c_void_p,c_int,c_int)
cc=fn('fluid_synth_cc',c_int,c_void_p,c_int,c_int,c_int)
write=fn('fluid_synth_write_s16',c_int,c_void_p,c_int,c_void_p,c_int,c_int,c_void_p,c_int,c_int)
delete=fn('delete_fluid_synth',None,c_void_p)
delete_settings=fn('delete_fluid_settings',None,c_void_p)
RATE=44100
def render(name,events,patches,duration,vol=0.6):
    s=new_settings();setnum(s,b'synth.sample-rate',RATE);setnum(s,b'synth.gain',vol)
    synth=new_synth(s)
    assert sfload(synth,b'/usr/share/sounds/sf2/TimGM6mb.sf2',1)>=0
    for ch,p in patches.items():program(synth,ch,p);cc(synth,ch,91,45)
    path=root/'assets'/f'{name}.wav'
    with wave.open(str(path),'wb') as w:
        w.setparams((2,2,RATE,0,'NONE','not compressed'))
        at=0
        for sec,ch,n,v in sorted(events)+[(duration,0,0,0)]:
            end=round(sec*RATE)
            count=end-at
            if count>0:
                buf=(c_short*(count*2))()
                write(synth,count,buf,0,2,buf,1,2);w.writeframes(bytes(buf));at=end
            if v:noteon(synth,ch,n,v)
            else:noteoff(synth,ch,n)
    delete(synth);delete_settings(s)
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',str(path),'-c:a','libmp3lame','-b:a','96k',str(path.with_suffix('.mp3'))],check=True)
    path.unlink()
def note(events,t,ch,n,d,v):
    events.extend([(t,ch,n,v),(t+d,ch,n,0)])
events=[]
chords=[[50,57,62,65],[46,53,57,62],[48,55,60,64],[45,52,57,60],[50,57,62,65],[53,60,64,69],[48,55,60,64],[45,52,57,64]]
melodies=[[69,72,74,72],[69,65,67,69],[67,72,76,74],[72,69,64,67],[69,74,77,76],[76,72,69,72],[67,72,74,76],[72,69,67,64]]
beat=.75
for bar,(chord,mel) in enumerate(zip(chords,melodies)):
    base=bar*4*beat
    for n in chord[:3]:note(events,base,1,n,2.6,34)
    for j,n in enumerate([chord[0],chord[1],chord[2],chord[3],chord[1],chord[2]]):
        note(events,base+j*.5,0,n+12,.42,42+(j%2)*4)
    for j,n in enumerate(mel):
        note(events,base+j*beat+.06,2,n,.63,52-(j%2)*6)
render('music',events,{0:46,1:48,2:8},24.6,.55)
events=[];note(events,0,0,67,.096,67);note(events,.04,1,79,.13,33)
render('turn',events,{0:115,1:10},.44,.6)
events=[]
for j,n in enumerate([60,64,67,72,76]):note(events,j*.13,0,n,.65,59-j*3)
note(events,0,1,48,1.2,36)
render('restored',events,{0:10,1:46},1.95,.6)
