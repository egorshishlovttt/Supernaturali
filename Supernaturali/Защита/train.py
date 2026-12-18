"""Воспроизводимый опыт. Python 3.9+, стандартная библиотека."""
from math import exp
from random import Random
from pathlib import Path
import json,csv
r=Random(127)
def features(a,b,c):
    return [1,(75-a)/20,(65-b)/25,-c]
def sigmoid(z):
    return 1/(1+exp(-z))
def score(x,w):
    return sigmoid(sum(u*v for u,v in zip(x,w)))
def sample():
    a,b,c=r.randint(35,100),r.randint(15,100),round(r.uniform(-1.6,1.1),1)
    # Условный генератор будущих исходов. Реальные данные вуза не используются.
    y=int(r.random()<sigmoid(-2.1+.052*(75-a)+.032*(65-b)-1.15*c))
    return a,b,c,y
train=[sample() for _ in range(800)]
test=[sample() for _ in range(200)]
w=[0.0]*4
for epoch in range(350):
    grad=[0]*4
    for a,b,c,y in train:
        x=features(a,b,c)
        err=score(x,w)-y
        for j in range(4):grad[j]+=err*x[j]
    w=[v-0.25*g/len(train) for v,g in zip(w,grad)]
tp=fp=fn=tn=0
for a,b,c,y in test:
    pred=score(features(a,b,c),w)>=.4
    if pred and y:tp+=1
    elif pred:fp+=1
    elif y:fn+=1
    else:tn+=1
out=Path(__file__).resolve().parent
res=dict(weights=w,train=len(train),test=len(test),tp=tp,fp=fp,fn=fn,tn=tn,f1=2*tp/(2*tp+fp+fn))
print(res)
(out/'model.json').write_text(json.dumps(res,indent=2),'utf8')
with (out/'synthetic.csv').open('w',newline='',encoding='utf8') as f:
    csv.writer(f).writerows([['sample','attendance_pct','activity_pct','grade_delta','outcome']]+[[name,*s] for name,d in [('train',train),('test',test)] for s in d])
