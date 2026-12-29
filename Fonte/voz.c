#include "voz.h"
#include <onnxruntime/onnxruntime_c_api.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
enum { TAXA = 44100, PASSO = 512 * 6, DIM = 144 };
static const OrtApi *a;
static OrtEnv *amb;
static OrtMemoryInfo *mem;
static OrtSession *s[4];
static char erro[400];
static const char *nomes[4] = {"duration_predictor", "text_encoder", "vector_estimator", "vocoder"};
static int ruim(OrtStatus *e) {
    if (!e) return 0;
    snprintf(erro, sizeof erro, "%s", a->GetErrorMessage(e)); a->ReleaseStatus(e); return 1;
}
void voz_fecha(void) { for (int i = 0; i < 4; i++) if (s[i]) { a->ReleaseSession(s[i]); s[i] = NULL; } }
const char *voz_abre(const char *pasta) {
    if (s[3]) return NULL;
    if (!a) a = OrtGetApiBase()->GetApi(ORT_API_VERSION);
    if (!a) return "versao";
    if (!amb && ruim(a->CreateEnv(ORT_LOGGING_LEVEL_ERROR, "sabiar", &amb))) return erro;
    if (!mem && ruim(a->CreateCpuMemoryInfo(OrtArenaAllocator, OrtMemTypeDefault, &mem))) return erro;
    OrtSessionOptions *o = NULL;
    if (ruim(a->CreateSessionOptions(&o))) return erro;
    int mau = ruim(a->SetIntraOpNumThreads(o, 3)) || ruim(a->DisableMemPattern(o)) || ruim(a->AddSessionConfigEntry(o, "session.intra_op.allow_spinning", "0"));
    for (int i = 0; i < 4 && !mau; i++) { char p[1200]; snprintf(p, sizeof p, "%s/%s.onnx", pasta, nomes[i]); mau = ruim(a->CreateSession(amb, p, o, &s[i])); }
    a->ReleaseSessionOptions(o);
    if (mau) { voz_fecha(); return erro; }
    return NULL;
}
static OrtValue *tensor(const void *d, size_t bytes, const int64_t *f, size_t nf, int inteiro) {
    OrtValue *v = NULL;
    ruim(a->CreateTensorWithDataAsOrtValue(mem, (void *)d, bytes, f, nf, inteiro ? ONNX_TENSOR_ELEMENT_DATA_TYPE_INT64 : ONNX_TENSOR_ELEMENT_DATA_TYPE_FLOAT, &v));
    return v;
}
static OrtValue *decimal(const float *d, int64_t x, int64_t y, int64_t z) {
    int64_t f[3] = {x, y, z}; return tensor(d, (size_t)(x * y * z) * 4, f, 3, 0);
}
static OrtValue *roda(int i, const char *const *ent, const OrtValue *const *v, size_t n, const char *sai) {
    for (size_t k = 0; k < n; k++) if (!v[k]) return NULL;
    OrtValue *r = NULL;
    return ruim(a->Run(s[i], NULL, ent, v, n, &sai, 1, &r)) ? NULL : r;
}
static float *dados(OrtValue *v) { float *p = NULL; return v && !ruim(a->GetTensorMutableData(v, (void **)&p)) ? p : NULL; }
static void solta(OrtValue *v) { if (v) a->ReleaseValue(v); }

const char *voz_fala(const int64_t *ids, int n, const float *ttl, const float *dp, const float *ruido, int nruido, int passos, float **saida, int *amostras) {
    if (!s[3]) return "fechada";
    snprintf(erro, sizeof erro, "voz");
    int64_t fi[2] = {1, n}, um = 1;
    float *mt = malloc(sizeof(float) * n), *ml = NULL, *z = NULL, *p; int certo = 0;
    for (int i = 0; i < n; i++) mt[i] = 1;
    OrtValue *vi = tensor(ids, sizeof(int64_t) * n, fi, 2, 1), *vt = decimal(ttl, 1, 50, 256), *vd = decimal(dp, 1, 8, 16), *vm = decimal(mt, 1, 1, n), *vl = NULL, *vz = NULL, *emb = NULL, *r = NULL;
    r = roda(0, (const char *[]){"text_ids", "style_dp", "text_mask"}, (const OrtValue *[]){vi, vd, vm}, 3, "duration");
    if (!(p = dados(r))) goto fim;
    int total = (int)(p[0] * TAXA), q = (total + PASSO - 1) / PASSO; if (q < 1) q = 1;
    solta(r); r = NULL;
    if (total < 1 || q * DIM > nruido) { snprintf(erro, sizeof erro, "duracao %d", total); goto fim; }
    emb = roda(1, (const char *[]){"text_ids", "style_ttl", "text_mask"}, (const OrtValue *[]){vi, vt, vm}, 3, "text_emb");
    if (!emb) goto fim;
    ml = malloc(sizeof(float) * q); for (int i = 0; i < q; i++) ml[i] = 1;
    size_t tz = sizeof(float) * q * DIM; z = malloc(tz); memcpy(z, ruido, tz);
    vl = decimal(ml, 1, 1, q); vz = decimal(z, 1, DIM, q);
    for (int i = 0; i < passos; i++) {
        float at = i, tt = passos;
        OrtValue *va = tensor(&at, 4, &um, 1, 0), *vv = tensor(&tt, 4, &um, 1, 0);
        r = roda(2, (const char *[]){"noisy_latent", "text_emb", "style_ttl", "text_mask", "latent_mask", "current_step", "total_step"}, (const OrtValue *[]){vz, emb, vt, vm, vl, va, vv}, 7, "denoised_latent");
        solta(va); solta(vv);
        if (!(p = dados(r))) goto fim;
        memcpy(z, p, tz); solta(r); r = NULL;
    }
    r = roda(3, (const char *[]){"latent"}, (const OrtValue *[]){vz}, 1, "wav_tts");
    if (!(p = dados(r))) goto fim;
    if (total > q * PASSO) total = q * PASSO;
    float *w = malloc(sizeof(float) * total), maior = 0;
    for (int i = 0; i < total; i++) { w[i] = p[i] * 1.6f; float m = w[i] < 0 ? -w[i] : w[i]; if (m > maior) maior = m; }
    if (maior > 0.95f) for (int i = 0; i < total; i++) w[i] *= 0.95f / maior;
    *saida = w; *amostras = total; certo = 1;
fim:
    solta(r); solta(emb); solta(vi); solta(vt); solta(vd); solta(vm); solta(vl); solta(vz); free(mt); free(ml); free(z);
    return certo ? NULL : erro;
}
