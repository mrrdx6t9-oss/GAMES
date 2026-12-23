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
# Original postcard-office waltz, acoustic guitar, piano, pizzicato strings and clarinet.
events=[]
chords=[[48,55,60,64],[45,52,57,60],[41,48,53,57],[43,50,55,59],[48,55,60,64],[44,51,56,60],[46,53,58,62],[43,50,55,59]]
melodies=[[76,79,81],[77,76,72],[74,77,81],[79,74,71],[76,79,84],[80,75,72],[77,74,70],[71,74,79]]
beat=.74
for bar,(chord,melody) in enumerate(zip(chords,melodies)):
 base=bar*beat*3
 for i,n in enumerate([chord[0],chord[2]+12,chord[3]+12]):note(events,base+i*beat,0,n,.45,47)
 for i,n in enumerate(melody):note(events,base+i*beat+.12,1,n,.5,39+(i==0)*4)
 note(events,base,2,chord[0]-12,beat*.8,35)
 if bar%2==0:note(events,base+beat,3,chord[1]+12,beat*1.7,24)
render('post-office',events,{0:24,1:0,2:45,3:71},18.2,.52)
events=[];note(events,0,0,72,.15,52);note(events,.12,0,76,.30,48);render('found',events,{0:8},.7,.5)
events=[];note(events,0,0,55,.14,35);render('tap',events,{0:24},.4,.5)
events=[]
for i,n in enumerate([60,64,67,72,76]):note(events,i*.12,0,n,.61,57-i*3)
render('return',events,{0:0},1.35,.5)
