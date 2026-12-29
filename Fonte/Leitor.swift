// Fila da voz natural: recebe uma frase por vez, fora da tela, e devolve o som em WAV.
import Foundation

final class Leitor {
    private let fila = DispatchQueue(label: "br.sabiar.voz", qos: .userInitiated)
    private let pasta = Bundle.main.resourceURL!.appendingPathComponent("vozes")
    private var vez = 0, esperando = 0 // só na linha principal
    // só na fila da voz:
    private var letras: [Int64] = [], ruido: [Float] = [], estilos: [String: (ttl: [Float], dp: [Float])] = [:], custo = 0.0
    typealias Fim = (Any?, String?) -> Void

    lazy var vozes: [String] = ["M1", "M2", "M3", "M4", "M5", "F1", "F2", "F3", "F4", "F5"].filter { FileManager.default.fileExists(atPath: pasta.appendingPathComponent($0 + ".bin").path) }

    private func decimais(_ nome: String) -> [Float] {
        guard let d = try? Data(contentsOf: pasta.appendingPathComponent(nome)) else { return [] }
        return [Float](unsafeUninitializedCapacity: d.count / 4) { b, n in n = d.copyBytes(to: b) / 4 }
    }
    private func abre() -> String? {
        if letras.isEmpty, let d = try? Data(contentsOf: pasta.appendingPathComponent("letras.json")) { letras = (try? JSONDecoder().decode([Int64].self, from: d)) ?? [] }
        if ruido.isEmpty { ruido = decimais("ruido.bin") }
        return voz_abre(pasta.path).map { String(cString: $0) }
    }
    func prepara(_ fim: @escaping Fim) { fila.async { let e = self.abre(); DispatchQueue.main.async { fim(e == nil, nil) } } }
    func limpa() { vez += 1 }
    /// O iPhone pediu memória: solta a voz, que abre de novo na próxima frase.
    func descansa() { if esperando == 0 { fila.async { voz_fecha() } } }

    /// passos: mais passos, som mais limpo. A primeira frase usa menos, para começar logo; as outras se ajustam à velocidade do aparelho.
    func fala(_ texto: String, voz: String, pausa: Int, passos pedidos: Int?, _ fim: @escaping Fim) {
        let t = texto.trimmingCharacters(in: .whitespacesAndNewlines), minha = vez, primeira = esperando == 0
        guard vozes.contains(voz) else { fim(["erro": "sem"], nil); return }
        guard !t.isEmpty, t.count <= 1200 else { fim(["erro": "texto"], nil); return }
        esperando += 1
        fila.async {
            var r: [String: Any] = ["erro": "cancelado"]
            if DispatchQueue.main.sync(execute: { self.vez == minha }) {
                r = autoreleasepool { self.gera(t, voz, pausa, pedidos, primeira) }
            }
            DispatchQueue.main.async { self.esperando -= 1; fim(r, nil) }
        }
    }
    private func gera(_ t: String, _ voz: String, _ pausa: Int, _ pedidos: Int?, _ primeira: Bool) -> [String: Any] {
        if let e = abre() { return ["erro": "voz", "motivo": e] }
        if estilos[voz] == nil { let d = decimais(voz + ".bin"); guard d.count == 50 * 256 + 8 * 16 else { return ["erro": "voz", "motivo": "estilo"] }; estilos[voz] = (Array(d[..<12800]), Array(d[12800...])) }
        let est = estilos[voz]!, frase = ".!?;:,".contains(t.last!) ? t : t + "."
        let ids = ("<pt>" + frase.decomposedStringWithCompatibilityMapping + "</pt>").unicodeScalars.compactMap { c -> Int64? in
            let v = Int(c.value); return v < letras.count && letras[v] >= 0 ? letras[v] : nil
        }
        let livre = custo > 0 ? min(10, max(5, Int(0.45 / custo))) : 8, passos = pedidos ?? (primeira ? min(6, livre) : livre)
        var som: UnsafeMutablePointer<Float>?, n: Int32 = 0
        let ini = Date()
        if let e = voz_fala(ids, Int32(ids.count), est.ttl, est.dp, ruido, Int32(ruido.count), Int32(passos), &som, &n) { return ["erro": "voz", "motivo": String(cString: e)] }
        defer { free(som) }
        let levou = Date().timeIntervalSince(ini), dura = Double(n) / 44100
        custo = custo == 0 ? levou / dura / Double(passos) : custo * 0.6 + levou / dura / Double(passos) * 0.4
        return ["wav": wav(som!, Int(n), pausa).base64EncodedString(), "ms": Int(levou * 1000), "dura": Int(dura * 1000), "passos": passos]
    }
    private func wav(_ s: UnsafePointer<Float>, _ n: Int, _ pausa: Int) -> Data {
        let bytes = (n + 44100 * max(0, min(1500, pausa)) / 1000) * 2
        var d = Data(capacity: 44 + bytes)
        func p<T: FixedWidthInteger>(_ v: T) { withUnsafeBytes(of: v.littleEndian) { d.append(contentsOf: $0) } }
        d.append(contentsOf: Array("RIFF".utf8)); p(UInt32(36 + bytes)); d.append(contentsOf: Array("WAVEfmt ".utf8))
        p(UInt32(16)); p(UInt16(1)); p(UInt16(1)); p(UInt32(44100)); p(UInt32(88200)); p(UInt16(2)); p(UInt16(16))
        d.append(contentsOf: Array("data".utf8)); p(UInt32(bytes))
        let a = [Int16](unsafeUninitializedCapacity: n) { b, k in for i in 0..<n { b[i] = Int16(max(-1, min(1, s[i])) * 32767).littleEndian }; k = n }
        a.withUnsafeBytes { d.append(contentsOf: $0) }
        d.append(Data(count: 44 + bytes - d.count))
        return d
    }
}
