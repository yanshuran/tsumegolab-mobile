"""Run against the local Worker only, with a new disposable guest."""
import json, sqlite3, urllib.request, urllib.error, uuid
from pathlib import Path
token=str(uuid.uuid4())
source=Path('../tsumego-factory/data/tsumego.db').resolve().as_uri()
db=sqlite3.connect(source+'?mode=ro',uri=True)
def post(action,rev=0,**kw):
    req=urllib.request.Request('http://127.0.0.1:8787/api/play',data=json.dumps(dict(action=action,rev=rev,**kw)).encode(),headers={'Authorization':'Bearer '+token,'Content-Type':'application/json'})
    with urllib.request.urlopen(req,timeout=15) as r:
        return json.load(r)
def solution(board):
    row=db.execute('select answer_tree from problems where init_black=? and init_white=?',tuple(json.dumps(board[x],separators=(',',':')) for x in ['b','w'])).fetchone()
    tree=json.loads(row[0])
    line=[]
    while tree['children']:
        best=next((n for n in tree['children'] if n['status']=='ok'),None)
        if not best: break
        line.append(best['coord'])
        tree=best
    return line
def run(s,mode,bot=0):
    s=post('start',s['rev'],mode=mode,bot=bot,rank=0)
    while s['current']:
        a=s['current']
        assert 'tree' not in a and 'q' not in a
        line=solution(a['board'])
        assert a['line']==line[:len(a['line'])]
        s=post('move',s['rev'],coord=line[len(a['line'])])
    result=s['profile']['last']
    assert result['correct']==len(result['items'])==10
    print(mode,result['correct'],s['profile']['rated'],s['profile']['xp'])
    return s
s=run(post('load'),'place')
assert s['profile']['placed']
s=run(s,'ai')
assert s['profile']['daily']==1
assert post('replay',s['rev'],i=0)['line']
r=post('review',s['rev'],i=0)
try:
    post('review',s['rev'],i=0)
    raise AssertionError('Duplicate accepted')
except urllib.error.HTTPError as e:
    assert e.code==409
assert post('load')['profile']['gold']==r['profile']['gold']
assert s['profile']['weekly']==30 and r['profile']['weekly']==60
assert post('load')['profile']['weekly']==60
n=run(r,'practice')
assert n['profile']['rated']==r['profile']['rated']
s=post('start',n['rev'],mode='ai',bot=3)
for _ in range(10):
    s=post('pass',s['rev'])
assert not s['profile']['last']['valid']
assert s['profile']['rated']==n['profile']['rated']
assert s['profile']['xp']==n['profile']['xp']
print('OK')
