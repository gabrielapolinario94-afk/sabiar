// O tocador: voz e trilha saem por aqui, fora da página, para a leitura continuar com a tela apagada.
// Recebe da página o capítulo atual e, em seguida, os outros; prepara as frases, toca uma atrás da outra e avisa em que ponto está.
// Tudo nesta classe roda na linha principal; só o preparo da voz fica na fila do Leitor.
import AVFoundation
import MediaPlayer
import UIKit

final class Tocador {
    struct Item { let c: Int, p: Int, n: Int, t: String, fim: Bool }
    enum Estado: String { case parado, preparando, lendo, pausado, fim, erro }

    /// Conta à página onde a leitura está. Responde true se a página recebeu.
    var avisa: ([String: Any], @escaping (Bool) -> Void) -> Void = { _, f in f(false) }
    private let leitor: Leitor
    private var estado = Estado.parado
    private var fundo = false // tela apagada ou outro aplicativo na frente

    init(_ l: Leitor) {
        leitor = l
        monta(); comandos()
        let n = NotificationCenter.default
        n.addObserver(forName: UIApplication.didEnterBackgroundNotification, object: nil, queue: .main) { [weak self] _ in self?.foiParaFundo() }
        n.addObserver(forName: UIApplication.willEnterForegroundNotification, object: nil, queue: .main) { [weak self] _ in self?.voltou() }
        n.addObserver(forName: AVAudioSession.interruptionNotification, object: nil, queue: .main) { [weak self] a in self?.interrompeu(a) }
        n.addObserver(forName: AVAudioSession.routeChangeNotification, object: nil, queue: .main) { [weak self] a in
            guard let r = a.userInfo?[AVAudioSessionRouteChangeReasonKey] as? UInt, r == AVAudioSession.RouteChangeReason.oldDeviceUnavailable.rawValue else { return }
            self?.calado = true; self?.pausa(); self?.atualiza() // tirou o fone: nada sai pelo alto-falante sem a pessoa pedir
        }
        n.addObserver(forName: .AVAudioEngineConfigurationChange, object: motor, queue: .main) { [weak self] _ in self?.refazSom() }
        n.addObserver(forName: AVAudioSession.mediaServicesWereResetNotification, object: nil, queue: .main) { [weak self] _ in self?.pausa(); self?.refaz = true }
    }

    // MARK: aparelhagem
    private let motor = AVAudioEngine(), falante = AVAudioPlayerNode(), ritmo = AVAudioUnitTimePitch()
    private let musicas = [AVAudioPlayerNode(), AVAudioPlayerNode()], mesa = AVAudioMixerNode(), corte = AVAudioUnitEQ(numberOfBands: 1)
    private let teto = AVAudioUnitEffect(audioComponentDescription: AudioComponentDescription(componentType: kAudioUnitType_Effect, componentSubType: kAudioUnitSubType_PeakLimiter, componentManufacturer: kAudioUnitManufacturer_Apple, componentFlags: 0, componentFlagsMask: 0))
    private let daVoz = AVAudioFormat(standardFormatWithSampleRate: 44100, channels: 1)!
    private let daTrilha = AVAudioFormat(standardFormatWithSampleRate: 32000, channels: 2)!, daMesa = AVAudioFormat(standardFormatWithSampleRate: 44100, channels: 2)!
    private var calado = false
    private var refaz = false // o sistema derrubou o som: recomeça a frase atual ao continuar

    private func monta() {
        let nos: [AVAudioNode] = [falante, ritmo, musicas[0], musicas[1], mesa, corte, teto]
        nos.forEach { motor.attach($0) }
        motor.connect(falante, to: ritmo, format: daVoz)
        motor.connect(ritmo, to: motor.mainMixerNode, format: daVoz)
        musicas.forEach { motor.connect($0, to: mesa, format: daTrilha) }
        motor.connect(mesa, to: corte, format: daMesa)
        motor.connect(corte, to: teto, format: daMesa)
        motor.connect(teto, to: motor.mainMixerNode, format: daMesa)
        let b = corte.bands[0]
        b.filterType = .parametric; b.frequency = 2200; b.bandwidth = 2; b.gain = 0; b.bypass = false
        corte.globalGain = -60
        #if targetEnvironment(simulator)
        mede()
        #endif
    }
    private func liga() -> Bool {
        let s = AVAudioSession.sharedInstance()
        do {
            try s.setCategory(.playback, mode: .default)
            try s.setActive(true)
            if !motor.isRunning { motor.prepare(); try motor.start() }
        } catch { return false }
        return motor.isRunning
    }
    /// Liga ou desliga a trilha e o aparelho conforme o momento: com a tela apagada, só há som enquanto a voz lê.
    private func atualiza() {
        let fala = estado == .lendo || estado == .preparando, musica = !chave.isEmpty && partes > 0 && !calado && (fala || !fundo)
        if fala || musica {
            guard liga() else { if fala { muda(.pausado) }; return }
            if musica { tocaTrilha() }
        }
        if !musica { musicas.forEach { if $0.isPlaying { $0.pause() } } }
        if !fala && !musica && motor.isRunning && !saindo { motor.pause() }
        relogio(musica || saindo)
    }

    // MARK: leitura
    private var vez = -1, livro = "", titulo = "", autor = "", voz = "", vel: Float = 1
    private var itens: [Item] = [], capitulos: [Int: String] = [:], completo = false, pos = 0, agendado = 0, lote = 0
    private var prontos: [Int: AVAudioPCMBuffer] = [:], pedidos = Set<Int>()
    private var capa: MPMediaItemArtwork?

    private func leItens(_ d: [String: Any]) -> [Item] {
        (d["itens"] as? [[String: Any]] ?? []).compactMap { x in
            guard let c = x["c"] as? Int, let p = x["p"] as? Int, let n = x["n"] as? Int, let t = x["t"] as? String else { return nil }
            return Item(c: c, p: p, n: n, t: t, fim: x["f"] as? Bool ?? false)
        }
    }
    func toca(_ d: [String: Any]) {
        limpa()
        vez = d["vez"] as? Int ?? 0
        let novo = d["livro"] as? String ?? ""
        if novo != livro { capa = nil }
        livro = novo; titulo = d["titulo"] as? String ?? ""; autor = d["autor"] as? String ?? ""; voz = d["voz"] as? String ?? ""
        ajustaVel(d["vel"])
        itens = leItens(d); completo = d["fim"] as? Bool ?? false; capitulos = [:]
        if let c = itens.first?.c { capitulos[c] = d["capitulo"] as? String ?? "" }
        pos = min(max(0, d["de"] as? Int ?? 0), max(0, itens.count - 1)); agendado = pos
        guard !itens.isEmpty else { muda(.fim); return }
        muda(.preparando)
        enche()
    }
    func tocaMais(_ d: [String: Any]) {
        guard d["vez"] as? Int == vez, !completo else { return }
        let l = leItens(d)
        if let c = l.first?.c {
            guard c > (itens.last?.c ?? -1) else { return }
            capitulos[c] = d["capitulo"] as? String ?? ""
        }
        itens += l; completo = d["fim"] as? Bool ?? false
        if estado == .preparando || estado == .lendo { if completo && pos >= itens.count { muda(.fim) } else { enche() } }
    }
    func ajustaVel(_ v: Any?) {
        vel = min(2, max(0.5, (v as? NSNumber)?.floatValue ?? 1))
        ritmo.rate = vel; ritmo.bypass = vel == 1
        anuncia()
    }
    func ajustaCapa(_ d: [String: Any]) {
        guard d["livro"] as? String == livro else { return }
        var img: UIImage?
        if let a = d["arquivo"] as? String, !a.contains("..") { img = UIImage(contentsOfFile: Bundle.main.resourceURL!.appendingPathComponent("web/" + a).path) }
        else if let b = d["dados"] as? String, let x = Data(base64Encoded: b) { img = UIImage(data: x) }
        capa = img.map { i in MPMediaItemArtwork(boundsSize: i.size) { _ in i } }
        anuncia()
    }
    func pausa() {
        guard estado == .lendo || estado == .preparando else { return }
        if falante.isPlaying { falante.pause() }
        muda(.pausado)
    }
    func segue() {
        guard estado == .pausado, !itens.isEmpty else { return }
        if refaz || pos >= itens.count { vaPara(min(pos, itens.count - 1)); return }
        muda(.preparando)
        enche(); agenda()
    }
    func para() {
        limpa()
        muda(.parado)
    }
    /// Um parágrafo para a frente ou para trás. Voltar no meio do parágrafo leva ao começo dele.
    func pula(_ d: Int) {
        guard !itens.isEmpty, estado != .parado else { return }
        let i = min(pos, itens.count - 1), a = itens[i]
        let mesmo = { (x: Item) in x.c == a.c && x.p == a.p }
        if d > 0 {
            guard let j = itens[i...].firstIndex(where: { !mesmo($0) }) else { return }
            vaPara(j)
        } else {
            var ini = i
            while ini > 0, mesmo(itens[ini - 1]) { ini -= 1 }
            if ini > 0, i - ini < 2 {
                let b = itens[ini - 1]
                ini -= 1
                while ini > 0, itens[ini - 1].c == b.c, itens[ini - 1].p == b.p { ini -= 1 }
            }
            vaPara(ini)
        }
    }
    private func limpa() {
        lote += 1
        falante.stop()
        leitor.limpa()
        itens = []; prontos = [:]; pedidos = []; pos = 0; agendado = 0
    }
    private func vaPara(_ i: Int) {
        lote += 1
        falante.stop()
        leitor.limpa(); pedidos = []
        pos = i; agendado = i
        muda(.preparando)
        enche(); agenda()
    }
    /// Pede as próximas frases, para não haver silêncio entre elas.
    private func enche() {
        guard estado == .lendo || estado == .preparando, pos < itens.count else { return }
        let deste = lote, desta = vez
        for i in pos..<min(pos + 5, itens.count) where prontos[i] == nil && !pedidos.contains(i) {
            pedidos.insert(i)
            leitor.som(itens[i].t, voz: voz, pausa: itens[i].fim ? 420 : 160, economia: fundo ? Double(vel) : 0) { [weak self] r in
                guard let s = self, s.lote == deste, s.vez == desta else { return }
                s.pedidos.remove(i)
                switch r {
                case .som(let b): s.prontos[i] = b
                case .pula: s.prontos[i] = s.mudo()
                case .cancelado: return
                case .erro: s.lote += 1; s.falante.stop(); s.muda(.erro); return
                }
                s.agenda()
            }
        }
    }
    private func mudo() -> AVAudioPCMBuffer { let b = AVAudioPCMBuffer(pcmFormat: daVoz, frameCapacity: 441)!; b.frameLength = 441; memset(b.floatChannelData![0], 0, 441 * 4); return b }
    private func agenda() {
        guard estado == .lendo || estado == .preparando else { return }
        let deste = lote
        while agendado < min(pos + 3, itens.count), let b = prontos[agendado] {
            let i = agendado
            agendado += 1
            falante.scheduleBuffer(b, completionCallbackType: .dataPlayedBack) { [weak self] _ in
                DispatchQueue.main.async { guard let s = self, s.lote == deste else { return }; s.acabou(i) }
            }
        }
        guard agendado > pos else { return }
        guard liga() else { muda(.pausado); return }
        if !falante.isPlaying { falante.play() }
        if estado != .lendo { muda(.lendo) }
    }
    private func acabou(_ i: Int) {
        prontos[i - 4] = nil
        pos = i + 1
        if pos >= itens.count {
            if completo { lote += 1; falante.stop(); pos = itens.count - 1; muda(.fim) } else { muda(.preparando) }
            return
        }
        if agendado <= pos { muda(.preparando) } else { conta() }
        enche(); agenda()
    }
    private func muda(_ e: Estado) {
        estado = e
        if e == .lendo || e == .preparando { refaz = false; calado = false }
        atualiza(); conta(); anuncia()
    }

    // MARK: avisar a página e guardar o ponto
    private func situacao() -> [String: Any] {
        let x = itens.isEmpty ? nil : itens[min(pos, itens.count - 1)]
        return ["vez": vez, "livro": livro, "estado": estado.rawValue, "c": x?.c ?? 0, "p": x?.p ?? 0, "n": x?.n ?? 0, "tem": x != nil, "ultimo": itens.last?.c ?? 0, "completo": completo]
    }
    private func conta() {
        let s = situacao()
        diario("\(fundo ? "fundo" : "frente") \(estado.rawValue) c\(s["c"]!) p\(s["p"]!) n\(s["n"]!) de \(itens.count)")
        if fundo {
            if s["tem"] as! Bool { UserDefaults.standard.set(["livro": livro, "c": s["c"]!, "p": s["p"]!], forKey: "ponto") }
        } else { avisa(s) { _ in } }
    }
    /// A página acabou de abrir: diz se há leitura em andamento e onde a última parou.
    func comoEsta() -> [String: Any] {
        var s = situacao()
        if let p = UserDefaults.standard.dictionary(forKey: "ponto") { s["ponto"] = p; UserDefaults.standard.removeObject(forKey: "ponto") }
        return s
    }
    private func foiParaFundo() { fundo = true; atualiza(); conta() }
    private func voltou() {
        fundo = false; calado = false
        atualiza()
        if vez >= 0 { avisa(situacao()) { ok in if ok { UserDefaults.standard.removeObject(forKey: "ponto") } } }
    }
    private func interrompeu(_ a: Notification) {
        guard let t = a.userInfo?[AVAudioSessionInterruptionTypeKey] as? UInt else { return }
        if t == AVAudioSession.InterruptionType.began.rawValue {
            retoma = estado == .lendo || estado == .preparando
            refaz = true
            pausa()
            refaz = true
        } else {
            let o = AVAudioSession.InterruptionOptions(rawValue: a.userInfo?[AVAudioSessionInterruptionOptionKey] as? UInt ?? 0)
            musicas.forEach { $0.stop() }; comecou = [false, false]
            if retoma && o.contains(.shouldResume) { segue() } else { atualiza() }
            retoma = false
        }
    }
    private var retoma = false
    /// Trocou o fone ou a caixa de som: o iPhone desmonta o som, e a frase atual recomeça.
    private func refazSom() {
        musicas.forEach { $0.stop() }; comecou = [false, false]
        if estado == .lendo || estado == .preparando { vaPara(min(pos, max(0, itens.count - 1))) } else { refaz = true; atualiza() }
    }

    // MARK: tela bloqueada e botões do fone
    private func comandos() {
        let c = MPRemoteCommandCenter.shared()
        func liga(_ k: MPRemoteCommand, _ f: @escaping (Tocador) -> Void) {
            k.isEnabled = true
            k.addTarget { [weak self] _ in
                guard let s = self, !s.itens.isEmpty else { return .noActionableNowPlayingItem }
                f(s); return .success
            }
        }
        liga(c.playCommand) { $0.continua() }
        liga(c.pauseCommand) { $0.pausa() }
        liga(c.togglePlayPauseCommand) { $0.estado == .lendo || $0.estado == .preparando ? $0.pausa() : $0.continua() }
        liga(c.nextTrackCommand) { $0.pula(1) }
        liga(c.previousTrackCommand) { $0.pula(-1) }
    }
    private func continua() { if estado == .fim { vaPara(0) } else { segue() } }
    private func anuncia() {
        let c = MPNowPlayingInfoCenter.default()
        guard !itens.isEmpty, estado != .parado, estado != .erro else { c.nowPlayingInfo = nil; c.playbackState = .stopped; return }
        let cap = capitulos[itens[min(pos, itens.count - 1)].c] ?? "", toca = estado == .lendo || estado == .preparando
        var i: [String: Any] = [MPMediaItemPropertyTitle: cap.isEmpty ? titulo : cap, MPMediaItemPropertyArtist: autor.isEmpty ? titulo : "\(titulo) · \(autor)", MPMediaItemPropertyAlbumTitle: titulo,
                                MPNowPlayingInfoPropertyIsLiveStream: false, MPNowPlayingInfoPropertyPlaybackRate: toca ? Double(vel) : 0]
        if let capa { i[MPMediaItemPropertyArtwork] = capa }
        c.nowPlayingInfo = i; c.playbackState = toca ? .playing : .paused
    }

    // MARK: trilha: a página compõe pedaços de música e entrega em WAV; aqui eles tocam em roda, um entrando enquanto o outro sai
    private let caixa = FileManager.default.urls(for: .cachesDirectory, in: .userDomainMask)[0].appendingPathComponent("trilha")
    private var chave = "", partes = 0, ganho: Float = 0, nivel: Float = 0, atual = 0, parte = 0, comecou = [false, false], dura = [0.0, 0.0], saindo = false, tique: Timer?
    private let troca = 4.0 // segundos de passagem, já preparados em cada pedaço
    private func pastaDa(_ k: String) -> URL { caixa.appendingPathComponent(String(k.utf8.reduce(UInt64(14695981039346656037)) { ($0 ^ UInt64($1)) &* 1099511628211 }, radix: 36)) }

    /// Começa a trilha pedida. Devolve quantos pedaços já estão guardados.
    func trilhaAbre(_ k: String, ganho g: Float) -> Int {
        let fm = FileManager.default, p = pastaDa(k)
        musicas.forEach { $0.stop() }; comecou = [false, false]; saindo = false; calado = false; nivel = 0
        chave = k; ganho = g; parte = 0
        for x in (try? fm.contentsOfDirectory(at: caixa, includingPropertiesForKeys: nil)) ?? [] where x.lastPathComponent != p.lastPathComponent { try? fm.removeItem(at: x) }
        try? fm.createDirectory(at: p, withIntermediateDirectories: true)
        partes = 0
        while fm.fileExists(atPath: p.appendingPathComponent("\(partes).wav").path) { partes += 1 }
        atualiza()
        return partes
    }
    func trilhaParte(_ d: [String: Any]) -> Bool {
        guard let k = d["chave"] as? String, k == chave, let n = d["n"] as? Int, n == partes, let b = (d["dados"] as? String).flatMap({ Data(base64Encoded: $0) }) else { return false }
        let meio = pastaDa(k).appendingPathComponent("\(n).parte")
        do {
            if d["inicio"] as? Bool == true { try b.write(to: meio) } else { let h = try FileHandle(forWritingTo: meio); try h.seekToEnd(); try h.write(contentsOf: b); try h.close() }
            if d["fim"] as? Bool == true { try FileManager.default.moveItem(at: meio, to: pastaDa(k).appendingPathComponent("\(n).wav")); partes += 1; atualiza() }
        } catch { return false }
        return true
    }
    func trilhaVolume(_ g: Float) { ganho = g }
    func trilhaPara() {
        guard !chave.isEmpty else { return }
        chave = ""; partes = 0; saindo = musicas.contains { $0.isPlaying }
        atualiza()
    }
    private func poe(_ j: Int) {
        guard partes > 0, let f = try? AVAudioFile(forReading: pastaDa(chave).appendingPathComponent("\(parte % partes).wav")), f.length > 0 else { return }
        musicas[j].stop()
        musicas[j].scheduleFile(f, at: nil, completionHandler: nil)
        musicas[j].play()
        comecou[j] = true; dura[j] = Double(f.length) / f.processingFormat.sampleRate; atual = j; parte += 1
    }
    private func tocaTrilha() {
        guard motor.isRunning else { return }
        if comecou[atual] { for j in 0...1 where comecou[j] && !musicas[j].isPlaying { musicas[j].play() } } else { poe(atual) }
    }
    private func relogio(_ sim: Bool) {
        if sim, tique == nil {
            let t = Timer(timeInterval: 0.1, repeats: true) { [weak self] _ in self?.passo() }
            RunLoop.main.add(t, forMode: .common); tique = t
        } else if !sim { tique?.invalidate(); tique = nil }
    }
    private func passo() {
        let fala = estado == .lendo || estado == .preparando
        let alvo = saindo ? 0 : ganho * (fala ? 0.35 : 1) // com a voz: um terço do volume, e abre espaço onde ficam as consoantes
        nivel += (alvo - nivel) * (saindo ? 0.3 : 0.12)
        corte.globalGain = max(-60, min(24, 20 * log10(max(nivel, 0.0005)) + 6))
        corte.bands[0].gain += ((fala ? -7 : 0) - corte.bands[0].gain) * 0.15
        if saindo {
            if nivel < 0.004 { saindo = false; musicas.forEach { $0.stop() }; comecou = [false, false]; atualiza() }
            return
        }
        guard comecou[atual], musicas[atual].isPlaying, let r = musicas[atual].lastRenderTime, r.isSampleTimeValid, let q = musicas[atual].playerTime(forNodeTime: r) else { return }
        if Double(q.sampleTime) / q.sampleRate >= dura[atual] - troca { poe(1 - atual) }
    }

    // MARK: diário do teste automático, só no simulador
    private func diario(_ t: String) {
        #if targetEnvironment(simulator)
        Tocador.anota(t + String(format: " som %.4f trilha %d", forca, partes)); forca = 0
        #endif
    }
    #if targetEnvironment(simulator)
    private var forca: Float = 0
    static func anota(_ t: String) {
        let u = FileManager.default.urls(for: .documentDirectory, in: .userDomainMask)[0].appendingPathComponent("diario.txt"), b = Data("\(Int(Date().timeIntervalSince1970)) \(t)\n".utf8)
        if let h = try? FileHandle(forWritingTo: u) { _ = try? h.seekToEnd(); try? h.write(contentsOf: b); try? h.close() } else { try? b.write(to: u) }
    }
    private func mede() {
        motor.mainMixerNode.installTap(onBus: 0, bufferSize: 4096, format: nil) { [weak self] b, _ in
            guard let d = b.floatChannelData?[0], b.frameLength > 0 else { return }
            var s: Float = 0
            for i in 0..<Int(b.frameLength) { s += d[i] * d[i] }
            let v = (s / Float(b.frameLength)).squareRoot()
            DispatchQueue.main.async { if let e = self { e.forca = max(e.forca, v) } }
        }
    }
    #endif
}
