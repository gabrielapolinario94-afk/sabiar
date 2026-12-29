// Voz natural (Supertonic 3) com o ONNX Runtime: a mesma conta do leitor.py da versão do Windows.
#pragma once
#include <stdint.h>
const char *voz_abre(const char *pasta);  // NULL = certo; senão, a mensagem de erro
void voz_fecha(void);
// *saida é liberada com free() por quem chamou. Devolve NULL se deu certo.
const char *voz_fala(const int64_t *ids, int n, const float *ttl, const float *dp, const float *ruido, int nruido, int passos, float **saida, int *amostras);
