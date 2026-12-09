# booster_upgrade.glb (Arctype) -> booster.js: exact geometry, node transforms and materials, for the global-THREE page
import json, struct, numpy as np, sys
b = open('booster_upgrade.glb', 'rb').read(); cl = struct.unpack('<I', b[12:16])[0]; J = json.loads(b[20:20 + cl])
off = 20 + cl; bl = struct.unpack('<I', b[off:off + 4])[0]; BIN = b[off + 8: off + 8 + bl]
CT = {5126: np.float32, 5123: np.uint16, 5125: np.uint32, 5121: np.uint8}; NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}
def acc(i):
    a = J['accessors'][i]; bv = J['bufferViews'][a['bufferView']]; o = bv.get('byteOffset', 0) + a.get('byteOffset', 0)
    n = a['count'] * NC[a['type']]; arr = np.frombuffer(BIN, CT[a['componentType']], n, o)
    return arr.reshape(a['count'], NC[a['type']]) if NC[a['type']] > 1 else arr
mats = [{'name': m['name'], 'c': m['pbrMetallicRoughness'].get('baseColorFactor', [1, 1, 1, 1])[:3], 'm': m['pbrMetallicRoughness'].get('metallicFactor', 0), 'r': m['pbrMetallicRoughness'].get('roughnessFactor', 0.5)} for m in J['materials']]
out = []
for n in J['nodes']:
    if 'mesh' not in n: continue
    for p in J['meshes'][n['mesh']]['primitives']:
        P = acc(p['attributes']['POSITION']).round(5).flatten().tolist(); I = acc(p['indices']).astype(int).flatten().tolist()
        out.append({'name': n['name'], 't': n.get('translation', [0, 0, 0]), 'r': n.get('rotation', [0, 0, 0, 1]), 's': n.get('scale', [1, 1, 1]), 'mat': p.get('material', 0), 'p': P, 'i': I})
open('booster.js', 'w').write('const BOOSTER_DATA = ' + json.dumps({'mats': mats, 'parts': out}, separators=(',', ':')) + ';\n')
allp = np.concatenate([np.array(o['p']).reshape(-1, 3) * np.array(o['s']) + np.array(o['t']) for o in out]); print(len(out), 'parts', allp.min(0), allp.max(0), mats)
