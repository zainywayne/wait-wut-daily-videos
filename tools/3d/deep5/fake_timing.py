import json
S = json.load(open('script.json')); t = 0.55; segs = []
for sc in S['scenes']:
    ws = sc['text'].split(); d = len(ws) / 2.7 + 0.3; wt = [[w, t + d * k / len(ws)] for k, w in enumerate(ws)]
    segs.append({'shot': sc['shot'], 'start': t, 'dur': d + sc['pause'], 'words': wt}); t += d + sc['pause']
segs.append({'shot': 'end', 'start': t, 'dur': 1.6, 'words': []})
g = lambda n: next(s for s in segs if s['shot'] == n)
def w(shot, word): return next(x[1] for x in g(shot)['words'] if word in x[0].lower())
EV = {'ign': w('launch', 'one') + 0.5, 'kn': g('knock')['start'] + 0.05, 'o1': g('ask2')['start'], 'o2': g('ask3')['start'], 'o3': g('ask4')['start']}
json.dump({'total': t + 1.6, 'ev': EV, 'segs': segs}, open('timing.json', 'w'), indent=1); print([(s['shot'], round(s['start'], 1)) for s in segs])
