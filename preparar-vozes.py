# Baixa o motor (ONNX Runtime, da Microsoft) e as vozes (Supertonic 3), confere cada arquivo e prepara a pasta vozes.
# Os pesos são guardados com metade do tamanho (float16) e voltam a float32 quando a voz abre.
import base64, concurrent.futures as cf, hashlib, io, json, os, shutil, subprocess, urllib.request, zipfile
import numpy as np, onnx
from onnx import helper, numpy_helper, TensorProto
HF = 'https://huggingface.co/Supertone/supertonic-3/resolve/3cadd1ee6394adea1bd021217a0e650ede09a323/'
# 1.28.0 de propósito: da 1.29 em diante a versão para iPhone manda estatísticas de uso à Microsoft.
NU = 'https://api.nuget.org/v3-flatcontainer/microsoft.ml.onnxruntime/1.28.0/microsoft.ml.onnxruntime.1.28.0.nupkg'
MODELOS = {'duration_predictor': 'c3eb91414d5ff8a7a239b7fe9e34e7e2bf8a8140d8375ffb14718b1c639325db', 'text_encoder': 'c7befd5ea8c3119769e8a6c1486c4edc6a3bc8365c67621c881bbb774b9902ff',
           'vector_estimator': '883ac868ea0275ef0e991524dc64f16b3c0376efd7c320af6b53f5b780d7c61c', 'vocoder': '085de76dd8e8d5836d6ca66826601f615939218f90e519f70ee8a36ed2a4c4ba'}
def pega(u):
    for i in range(4):
        try: return urllib.request.urlopen(u, timeout=300).read()
        except OSError:
            if i == 3: raise
def motor():
    b = pega(NU); assert base64.b64encode(hashlib.sha512(b).digest()).decode() == '2X2D0DH6dEzWfath6I3uzItsPBGxqYlRsPz3OFK7S9Tfk10McWdKGegNjT8KmOAtkSno3yTF9eo43mDvn9salw==', 'motor diferente do esperado'
    z = zipfile.ZipFile(io.BytesIO(b)); open('motor.zip', 'wb').write(z.read('runtimes/ios/native/onnxruntime.xcframework.zip')); open('vozes/LICENCA-onnxruntime.txt', 'wb').write(z.read('LICENSE'))
    subprocess.run(['unzip', '-qo', 'motor.zip', '-d', '.'], check=True); os.remove('motor.zip'); shutil.rmtree('__MACOSX', ignore_errors=True)
def modelo(n):
    b = pega(HF + f'onnx/{n}.onnx'); assert hashlib.sha256(b).hexdigest() == MODELOS[n], n
    m = onnx.load_from_string(b); casts = []
    for t in m.graph.initializer:
        if t.data_type != TensorProto.FLOAT: continue
        v = numpy_helper.to_array(t)
        if v.size < 1024 or np.abs(v).max() > 60000: continue
        nome = t.name; t.CopyFrom(numpy_helper.from_array(v.astype(np.float16), nome + '_f16')); casts.append(helper.make_node('Cast', [nome + '_f16'], [nome], to=TensorProto.FLOAT))
    nos = list(m.graph.node); del m.graph.node[:]; m.graph.node.extend(casts + nos)
    onnx.save(m, f'vozes/{n}.onnx'); print(n, len(casts), 'pesos', os.path.getsize(f'vozes/{n}.onnx') // 10**6, 'MB')
def estilo(n):
    j = json.loads(pega(HF + f'voice_styles/{n}.json'))
    np.concatenate([np.array(j[c]['data'], '<f4').ravel() for c in ('style_ttl', 'style_dp')]).tofile(f'vozes/{n}.bin')
shutil.rmtree('vozes', ignore_errors=True); os.makedirs('vozes')
with cf.ThreadPoolExecutor(8) as p:
    t = [p.submit(motor)] + [p.submit(modelo, n) for n in MODELOS] + [p.submit(estilo, s + str(i)) for s in 'MF' for i in range(1, 6)]
    for x in t: x.result()
open('vozes/letras.json', 'wb').write(pega(HF + 'onnx/unicode_indexer.json')); open('vozes/LICENCA-supertonic.txt', 'wb').write(pega(HF + 'LICENSE'))
np.random.default_rng(7).standard_normal(144 * 900).astype('<f4').tofile('vozes/ruido.bin')
