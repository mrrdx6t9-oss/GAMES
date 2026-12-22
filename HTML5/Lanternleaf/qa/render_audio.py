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
# Original 8-bar night garden theme: harp, celesta, bassoon, and soft strings.
events=[]
chords=[[48,55,60,63],[44,51,56,60],[46,53,58,62],[43,50,55,58],[48,55,60,67],[41,48,53,57],[46,53,58,62],[43,50,55,62]]
melodies=[[72,75,79,77],[75,72,68,72],[70,74,77,74],[67,70,74,70],[72,79,82,79],[77,72,69,72],[74,77,82,77],[74,70,67,71]]
beat=.83
for bar,(chord,melody) in enumerate(zip(chords,melodies)):
    base=bar*4*beat
    for n in chord[:3]:note(events,base,1,n,3.0,27)
    for j,n in enumerate([chord[0],chord[2],chord[1],chord[3],chord[2],chord[1],chord[3],chord[2]]):
        note(events,base+j*beat/2,0,n+12,.38,47+(j%3)*3)
    for j,n in enumerate(melody):note(events,base+j*beat+.09,2,n,.64,42+(j%2)*4)
    note(events,base,3,chord[0]-12,1.45,32)
render('night-garden',events,{0:46,1:49,2:8,3:70},27.1,.52)
events=[];note(events,0,0,76,.09,53);note(events,.045,0,83,.18,40)
render('bloom',events,{0:9},.52,.6)
events=[];note(events,0,0,72,.14,55);note(events,.10,0,79,.24,40)
render('rescue',events,{0:8},.65,.57)
events=[];note(events,0,0,48,.21,37);note(events,.09,0,44,.3,32)
render('miss',events,{0:70},.7,.53)
events=[]
for j,n in enumerate([60,67,72,75,79]):note(events,j*.14,0,n,.62,57-j*2)
note(events,0,1,48,1.15,33)
render('festival',events,{0:46,1:8},1.7,.6)
