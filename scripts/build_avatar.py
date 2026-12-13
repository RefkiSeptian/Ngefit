"""Bangun data avatar Ngefit dari aset MakeHuman (CC0).

Keluaran: avatar.json (data biner dalam base64)
- mesh tubuh perempuan dewasa (campuran tiga ras secara seimbang), lengan diturunkan
- target bentuk (morph) untuk berat badan & tiap ukuran tubuh
- cincin titik ukur (dari plugin pengukuran MakeHuman), posisi sendi, label bagian tubuh
Satuan keluaran: cm, telapak kaki di y = 0.
"""
import json, math, re, struct, sys
import numpy as np

import os
# folder 'makehuman' dari https://github.com/makehumancommunity/makehuman (aset CC0)
MH = os.environ.get('MAKEHUMAN_DIR', 'makehuman-repo/makehuman')
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(__file__), '..', 'public')

# ---------- mesh dasar ----------
verts, faces, groups = [], [], {}
cur = None
for line in open(f'{MH}/data/3dobjs/base.obj'):
    if line.startswith('v '):
        verts.append([float(x) for x in line.split()[1:4]])
    elif line.startswith('g '):
        cur = line.split()[1]
    elif line.startswith('f '):
        idx = [int(t.split('/')[0]) - 1 for t in line.split()[1:]]
        groups.setdefault(cur, set()).update(idx)
        if cur == 'body':
            faces.append(idx)
V = np.array(verts, dtype=np.float64)
NV = len(V)
NBODY = 13380


def baca_target(nama):
    d = np.zeros_like(V)
    for line in open(f'{MH}/data/targets/{nama}.target'):
        if not line.strip() or line.startswith('#'):
            continue
        p = line.split()
        d[int(p[0])] = [float(p[1]), float(p[2]), float(p[3])]
    return d


# bentuk dasar: perempuan muda, otot & berat rata-rata, ras dicampur seimbang
dasar_uni = baca_target('macrodetails/universal-female-young-averagemuscle-averageweight')
ras = sum(baca_target(f'macrodetails/{r}-female-young') for r in ['african', 'asian', 'caucasian']) / 3
V0 = V + dasar_uni + ras

# ---------- target bentuk ----------
morph = {}
morph['kurus'] = baca_target('macrodetails/universal-female-young-averagemuscle-minweight') - dasar_uni
morph['gemuk'] = baca_target('macrodetails/universal-female-young-averagemuscle-maxweight') - dasar_uni
for m in ['bust-circ', 'underbust-circ', 'waist-circ', 'hips-circ', 'thigh-circ', 'calf-circ', 'upperarm-circ',
          'shoulder-dist', 'upperleg-height', 'lowerleg-height', 'knee-circ', 'ankle-circ']:
    for arah in ['decr', 'incr']:
        morph[f'{m}-{arah}'] = baca_target(f'measure/measure-{m}-{arah}')
for arah in ['volume-decr', 'volume-incr']:
    morph[f'buttocks-{arah}'] = baca_target(f'buttocks/buttocks-{arah}')

# ---------- kerangka & bobot ----------
sk = json.load(open(f'{MH}/data/rigs/default.mhskel'))
wt = json.load(open(f'{MH}/data/rigs/default_weights.mhw'))['weights']


def sendi(nama, P):
    return P[sk['joints'][nama]].mean(0)


def bobot_rantai(cocok):
    w = np.zeros(NV)
    for tulang, daftar in wt.items():
        if cocok(tulang):
            for i, x in daftar:
                w[i] += x
    return np.clip(w, 0, 1)


def sisi(t):
    return t.endswith('.L') and 'L' or t.endswith('.R') and 'R' or None


LENGAN = re.compile(r'^(upperarm|lowerarm|wrist|finger|metacarpal)')
KAKI = re.compile(r'^(upperleg|lowerleg|foot|toe)')

# turunkan lengan dari pose-A menjadi hampir lurus ke bawah
for s in ['L', 'R']:
    w = bobot_rantai(lambda t: LENGAN.match(t) and sisi(t) == s)
    bahu = sendi(f'upperarm01.{s}____head', V0)
    siku = sendi(f'lowerarm01.{s}____head', V0)
    arah = siku - bahu
    sudut_kini = math.atan2(arah[1], arah[0])  # sudut di bidang depan (x, y)
    tanda = 1 if arah[0] > 0 else -1
    sudut_target = -math.pi / 2 + tanda * math.radians(11)
    th = sudut_target - sudut_kini
    c, sn = math.cos(th), math.sin(th)
    R = np.array([[c, -sn, 0], [sn, c, 0], [0, 0, 1]])
    W = w[:, None]
    V0 = (1 - W) * V0 + W * ((V0 - bahu) @ R.T + bahu)
    for k in morph:
        morph[k] = (1 - W) * morph[k] + W * (morph[k] @ R.T)
    print(f'lengan {s}: putar {math.degrees(th):.1f}°')

# ---------- satuan cm, telapak di y=0 ----------
SK = 10.0
lantai = V0[:NBODY, 1].min()
pusat_x = (V0[:NBODY, 0].max() + V0[:NBODY, 0].min()) / 2
V0 = (V0 - np.array([pusat_x, lantai, 0])) * SK
for k in morph:
    morph[k] *= SK

# ---------- label bagian tubuh (untuk mengiris badan/kaki/lengan) ----------
label = np.zeros(NBODY, dtype=np.uint8)  # 0 badan, 1 kepala/leher, 2 lenganKiri(+x), 3 lenganKanan, 4 kakiKiri, 5 kakiKanan
skor = {k: bobot_rantai(f)[:NBODY] for k, f in {
    1: lambda t: t.startswith(('neck', 'head', 'jaw', 'eye', 'oculi', 'oris', 'tongue', 'temporalis', 'levator', 'orbicularis', 'risorius', 'special0')),
    'aL': lambda t: LENGAN.match(t) and sisi(t) == 'L',
    'aR': lambda t: LENGAN.match(t) and sisi(t) == 'R',
    'kL': lambda t: KAKI.match(t) and sisi(t) == 'L',
    'kR': lambda t: KAKI.match(t) and sisi(t) == 'R',
}.items()}
xL = sendi('upperarm01.L____head', V0)[0]
kandidat = np.stack([1 - sum(skor[k] for k in skor), skor[1], skor['aL'], skor['aR'], skor['kL'], skor['kR']], 1)
pilih = kandidat.argmax(1)
peta = np.array([0, 1, 2, 3, 4, 5])
label = peta[pilih].astype(np.uint8)
# pastikan "kiri" = x positif
if xL < 0:
    label = np.where(label == 2, 3, np.where(label == 3, 2, label))
    label = np.where(label == 4, 5, np.where(label == 5, 4, label)).astype(np.uint8)

# ---------- mata (proxy low-poly: tiap titik = satu titik helper) ----------
mata_idx = []
baca = False
for line in open(f'{MH}/data/eyes/low-poly/low-poly.mhclo'):
    if line.startswith('verts'):
        baca = True
        continue
    if baca:
        p = line.split()
        if len(p) == 1 and p[0].isdigit():
            mata_idx.append(int(p[0]))
        elif p:
            break
mata_uv, mata_f_v, mata_f_uv = [], [], []
for line in open(f'{MH}/data/eyes/low-poly/low-poly.obj'):
    if line.startswith('vt '):
        mata_uv.append([float(x) for x in line.split()[1:3]])
    elif line.startswith('f '):
        ids = [t.split('/') for t in line.split()[1:]]
        vv = [int(t[0]) - 1 for t in ids]
        tt = [int(t[1]) - 1 for t in ids]
        for k in range(1, len(vv) - 1):
            mata_f_v += [vv[0], vv[k], vv[k + 1]]
            mata_f_uv += [tt[0], tt[k], tt[k + 1]]

# satukan tiap pasangan (titik, uv) supaya bisa jadi satu buffer
pasangan = {}
mata_pos_idx, mata_uv_out, mata_index = [], [], []
for v, t in zip(mata_f_v, mata_f_uv):
    key = (v, t)
    if key not in pasangan:
        pasangan[key] = len(mata_pos_idx)
        mata_pos_idx.append(mata_idx[v])
        mata_uv_out.append(mata_uv[t])
    mata_index.append(pasangan[key])

# titik yang diekspor: tubuh + titik mata
ekspor = list(range(NBODY)) + sorted(set(mata_pos_idx))
posisi_ekspor = {v: i for i, v in enumerate(ekspor)}
mata_local = [posisi_ekspor[v] for v in mata_pos_idx]

# ---------- segitiga tubuh ----------
tri = []
for f in faces:
    for k in range(1, len(f) - 1):
        tri += [f[0], f[k], f[k + 1]]

# ---------- sendi & cincin ukur ----------
SENDI = {
    'mataKakiL': 'foot.L____head', 'mataKakiR': 'foot.R____head',
    'lututL': 'lowerleg01.L____head', 'lututR': 'lowerleg01.R____head',
    'pahaL': 'upperleg01.L____head', 'pahaR': 'upperleg01.R____head',
    'bahuL': 'upperarm01.L____head', 'bahuR': 'upperarm01.R____head',
    'sikuL': 'lowerarm01.L____head', 'sikuR': 'lowerarm01.R____head',
    'pergelanganL': 'wrist.L____head', 'pergelanganR': 'wrist.R____head',
    'leher': 'neck01____head', 'kepala': 'head____head',
}
sendi_out = {}
for nama, j in SENDI.items():
    idx = sk['joints'][j]
    base = V0[idx].mean(0)
    sendi_out[nama] = {'dasar': base.round(3).tolist(), 'morph': {k: morph[k][idx].mean(0).round(4).tolist() for k in morph}}

teks = open(f'{MH}/plugins/0_modeling_a_measurement.py').read()
cincin = {}
for nama, isi in re.findall(r"self\.Measures\['measure/measure-([a-z\-]+)-decr\|incr'\]\s*=\s*\[([^\]]*)\]", teks):
    cincin[nama] = [int(x) for x in isi.replace(' ', '').split(',') if x]

# titik selangkangan: titik tubuh paling bawah di garis tengah, di atas lutut
badan = V0[:NBODY]
lutut_y = sendi_out['lututL']['dasar'][1]
calon = np.where((np.abs(badan[:, 0]) < 0.6) & (badan[:, 1] > lutut_y + 20))[0]
selangkangan = int(calon[badan[calon, 1].argmin()])

# ---------- tulis biner ----------
def f32(a):
    return np.asarray(a, dtype=np.float32).tobytes()

blok = bytearray()
meta = {'lisensi': 'Mesh & target dari MakeHuman (CC0 1.0). https://github.com/makehumancommunity/makehuman',
        'jumlahTitik': len(ekspor), 'jumlahTubuh': NBODY}

def tambah(nama, data, **info):
    off = len(blok)
    blok.extend(data)
    while len(blok) % 4:
        blok.append(0)
    meta.setdefault('blok', {})[nama] = {'offset': off, 'bytes': len(data), **info}

tambah('posisi', f32(V0[ekspor]))
tambah('segitiga', np.asarray(tri, dtype=np.uint32).tobytes())
tambah('label', label.tobytes())
tambah('mataIndex', np.asarray(mata_index, dtype=np.uint16).tobytes())
tambah('mataTitik', np.asarray(mata_local, dtype=np.uint16).tobytes())
tambah('mataUV', f32(mata_uv_out))
meta['morph'] = []
for k, d in morph.items():
    de = d[ekspor]
    nz = np.where(np.abs(de).max(1) > 1e-4)[0]
    tambah(f'morph:{k}:idx', nz.astype(np.uint16).tobytes())
    tambah(f'morph:{k}:d', f32(de[nz]))
    meta['morph'].append({'nama': k, 'n': int(len(nz))})
meta['sendi'] = sendi_out
meta['cincin'] = cincin
meta['selangkangan'] = selangkangan

import base64
# biner disimpan sebagai base64 di dalam JSON supaya cukup satu file yang bisa disajikan di mana saja
meta['data'] = base64.b64encode(bytes(blok)).decode()
json.dump(meta, open(f'{OUT}/avatar.json', 'w'), separators=(',', ':'))
print('titik', len(ekspor), 'segitiga', len(tri) // 3, 'bin', len(blok) // 1024, 'KB', 'json', len(json.dumps(meta)) // 1024, 'KB')
print('tinggi dasar', V0[:NBODY, 1].max().round(1), 'cm; label', np.bincount(label))
print('cincin', list(cincin.keys()))
