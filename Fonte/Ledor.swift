// Ledor: mostra a estante e o leitor que vão dentro do aplicativo (pasta web) e faz o que a tela sozinha não consegue.
import AVFoundation
import UIKit
import WebKit

@main
final class AppDelegate: UIResponder, UIApplicationDelegate {
    var window: UIWindow?
    func application(_ application: UIApplication, didFinishLaunchingWithOptions opcoes: [UIApplication.LaunchOptionsKey: Any]?) -> Bool {
        let w = UIWindow(frame: UIScreen.main.bounds)
        w.rootViewController = Tela()
        w.makeKeyAndVisible()
        window = w
        return true
    }
}

/// Entrega os arquivos da pasta web no endereço ledor://app/ e respeita pedidos por partes (o tocador de som exige).
final class Arquivos: NSObject, WKURLSchemeHandler {
    private let raiz = Bundle.main.resourceURL!.appendingPathComponent("web").standardizedFileURL
    private let tipos = ["html": "text/html; charset=utf-8", "js": "text/javascript; charset=utf-8", "css": "text/css; charset=utf-8", "json": "application/json",
                         "svg": "image/svg+xml", "png": "image/png", "jpg": "image/jpeg", "mp3": "audio/mpeg", "webmanifest": "application/manifest+json"]
    func webView(_ webView: WKWebView, start tarefa: WKURLSchemeTask) {
        guard let url = tarefa.request.url else { return }
        let nome = url.path == "/" || url.path.isEmpty ? "/index.html" : url.path
        let arq = raiz.appendingPathComponent(nome).standardizedFileURL
        guard arq.path.hasPrefix(raiz.path + "/"), let tudo = try? Data(contentsOf: arq, options: .mappedIfSafe) else {
            tarefa.didReceive(HTTPURLResponse(url: url, statusCode: 404, httpVersion: "HTTP/1.1", headerFields: [:])!)
            tarefa.didFinish()
            return
        }
        var cab = ["Content-Type": tipos[arq.pathExtension.lowercased()] ?? "application/octet-stream", "Accept-Ranges": "bytes", "Cache-Control": "no-cache"]
        var corpo = tudo, codigo = 200
        if let f = tarefa.request.value(forHTTPHeaderField: "Range"), f.hasPrefix("bytes="), !tudo.isEmpty {
            let p = f.dropFirst(6).split(separator: "-", omittingEmptySubsequences: false).map { Int($0) }
            if p.count == 2, p[0] != nil || p[1] != nil {
                let de = p[0] ?? max(0, tudo.count - p[1]!), ate = p[0] == nil ? tudo.count - 1 : min(p[1] ?? tudo.count - 1, tudo.count - 1)
                if de <= ate {
                    corpo = tudo.subdata(in: de..<(ate + 1)); codigo = 206
                    cab["Content-Range"] = "bytes \(de)-\(ate)/\(tudo.count)"
                }
            }
        }
        cab["Content-Length"] = String(corpo.count)
        tarefa.didReceive(HTTPURLResponse(url: url, statusCode: codigo, httpVersion: "HTTP/1.1", headerFields: cab)!)
        tarefa.didReceive(corpo)
        tarefa.didFinish()
    }
    func webView(_ webView: WKWebView, stop tarefa: WKURLSchemeTask) {}
}

final class Tela: UIViewController, WKUIDelegate, WKNavigationDelegate, WKScriptMessageHandlerWithReply, AVSpeechSynthesizerDelegate {
    private var web: WKWebView!
    private let leitor = Leitor()
    private lazy var tocador = Tocador(leitor)
    override var preferredStatusBarStyle: UIStatusBarStyle { .default }

    override func viewDidLoad() {
        super.viewDidLoad()
        let fundo = UIColor { $0.userInterfaceStyle == .dark ? UIColor(red: 0x17 / 255, green: 0x15 / 255, blue: 0x12 / 255, alpha: 1) : UIColor(red: 0xf6 / 255, green: 0xf1 / 255, blue: 0xe7 / 255, alpha: 1) } // o mesmo --bg de estilo.css
        view.backgroundColor = fundo
        let c = WKWebViewConfiguration()
        c.setURLSchemeHandler(Arquivos(), forURLScheme: "ledor")
        c.userContentController.addScriptMessageHandler(self, contentWorld: .page, name: "ledor")
        c.allowsInlineMediaPlayback = true
        c.mediaTypesRequiringUserActionForPlayback = []
        web = WKWebView(frame: .zero, configuration: c)
        web.uiDelegate = self
        web.navigationDelegate = self
        web.isOpaque = false
        web.backgroundColor = fundo
        web.scrollView.backgroundColor = fundo
        web.scrollView.contentInsetAdjustmentBehavior = .never
        web.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(web)
        NSLayoutConstraint.activate([
            web.topAnchor.constraint(equalTo: view.safeAreaLayoutGuide.topAnchor), web.bottomAnchor.constraint(equalTo: view.bottomAnchor),
            web.leadingAnchor.constraint(equalTo: view.leadingAnchor), web.trailingAnchor.constraint(equalTo: view.trailingAnchor)
        ])
        tocador.avisa = { [weak self] e, fim in
            guard let w = self?.web else { fim(false); return }
            w.callAsyncJavaScript("return window.falaEvento ? falaEvento(e) : false", arguments: ["e": e], in: nil, in: .page) { r in
                if case .success(let v) = r { fim(v as? Bool ?? false) } else { fim(false) }
            }
        }
        #if targetEnvironment(simulator)
        NotificationCenter.default.addObserver(forName: UIApplication.didBecomeActiveNotification, object: nil, queue: .main) { [weak self] _ in
            DispatchQueue.main.asyncAfter(deadline: .now() + 3) {
                self?.web.evaluateJavaScript("JSON.stringify([FALA.estado, LV.cap, LV.par, FALA.pos, document.querySelectorAll('.lendo').length])") { v, _ in Tocador.anota("PAGINA \(v ?? "nada")") }
            }
        }
        #endif
        abre()
    }
    override func didReceiveMemoryWarning() { super.didReceiveMemoryWarning(); leitor.descansa() }
    private func abre() { web.load(URLRequest(url: URL(string: "ledor://app/index.html")!)) }

    // MARK: pedidos da tela
    func userContentController(_ u: WKUserContentController, didReceive m: WKScriptMessage, replyHandler: @escaping (Any?, String?) -> Void) {
        guard m.frameInfo.isMainFrame, m.frameInfo.securityOrigin.protocol == "ledor", let d = m.body as? [String: Any], let acao = d["acao"] as? String else { replyHandler(nil, "pedido"); return }
        switch acao {
        case "leitorTem": replyHandler(leitor.vozes, nil)
        case "leitorPrepara": leitor.prepara(replyHandler)
        case "leitorFala": leitor.fala(d["texto"] as? String ?? "", voz: d["voz"] as? String ?? "", pausa: (d["pausa"] as? NSNumber)?.intValue ?? 0, passos: (d["passos"] as? NSNumber)?.intValue, replyHandler)
        case "toca": tocador.toca(d); replyHandler(true, nil)
        case "tocaMais": tocador.tocaMais(d); replyHandler(true, nil)
        case "tocaPausa": tocador.pausa(); replyHandler(true, nil)
        case "tocaSegue": tocador.segue(); replyHandler(true, nil)
        case "tocaPula": tocador.pula((d["d"] as? NSNumber)?.intValue ?? 1); replyHandler(true, nil)
        case "tocaPara": tocador.para(); replyHandler(true, nil)
        case "tocaVel": tocador.ajustaVel(d["vel"]); replyHandler(true, nil)
        case "tocaCapa": tocador.ajustaCapa(d); replyHandler(true, nil)
        case "tocaEstado": replyHandler(tocador.comoEsta(), nil)
        case "trilhaAbre": replyHandler(tocador.trilhaAbre(d["chave"] as? String ?? "", ganho: (d["ganho"] as? NSNumber)?.floatValue ?? 0), nil)
        case "trilhaParte": replyHandler(tocador.trilhaParte(d), nil)
        case "trilhaVol": tocador.trilhaVolume((d["ganho"] as? NSNumber)?.floatValue ?? 0); replyHandler(true, nil)
        case "trilhaPara": tocador.trilhaPara(); replyHandler(true, nil)
        case "vozes": replyHandler(vozes(), nil)
        case "cala": cala(); replyHandler(true, nil)
        case "fala": fala(d["texto"] as? String ?? "", voz: d["voz"] as? String ?? "", vel: (d["vel"] as? NSNumber)?.floatValue ?? 1, replyHandler)
        case "baixa":
            let urls = (d["urls"] as? [String] ?? []).compactMap { URL(string: $0) }
            Task { @MainActor in replyHandler(await self.baixa(urls), nil) }
        default: replyHandler(nil, "pedido")
        }
    }
    // MARK: voz do iPhone
    private let falante = AVSpeechSynthesizer()
    private var falando: (frase: AVSpeechUtterance, fim: (Any?, String?) -> Void)?
    private func vozes() -> [[String: String]] {
        AVSpeechSynthesisVoice.speechVoices().filter { v in
            guard v.language == "pt-BR" else { return false }
            if #available(iOS 17.0, *) { return !v.voiceTraits.contains(.isNoveltyVoice) }
            return true
        }.map { v in
            let q = v.quality == .default ? "" : v.quality == .enhanced ? "aprimorada" : "premium", marcada = v.name.contains("(")
            return ["id": v.identifier, "nome": q.isEmpty || marcada ? v.name : "\(v.name) (\(q))"]
        }
    }
    private func acaba(_ ok: Bool, _ u: AVSpeechUtterance? = nil) {
        guard let f = falando, u == nil || u === f.frase else { return }
        falando = nil
        f.fim(ok, nil)
    }
    private func cala() { acaba(false); falante.stopSpeaking(at: .immediate) }
    private func fala(_ texto: String, voz: String, vel: Float, _ fim: @escaping (Any?, String?) -> Void) {
        cala()
        guard !texto.isEmpty, let v = AVSpeechSynthesisVoice(identifier: voz) ?? AVSpeechSynthesisVoice(language: "pt-BR") else { fim(false, nil); return }
        falante.delegate = self
        try? AVAudioSession.sharedInstance().setCategory(.playback, mode: .default) // fala mesmo no silencioso
        try? AVAudioSession.sharedInstance().setActive(true)
        let u = AVSpeechUtterance(string: texto)
        u.voice = v
        u.rate = min(0.65, max(0.3, AVSpeechUtteranceDefaultSpeechRate + (vel - 1) * 0.25))
        falando = (u, fim)
        falante.speak(u)
    }
    func speechSynthesizer(_ s: AVSpeechSynthesizer, didFinish u: AVSpeechUtterance) { DispatchQueue.main.async { self.acaba(true, u) } }
    func speechSynthesizer(_ s: AVSpeechSynthesizer, didCancel u: AVSpeechUtterance) { DispatchQueue.main.async { self.acaba(false, u) } }

    /// Livros grátis: só dos sites do catálogo. Devolve { dados } em base64 ou { erro }.
    private func baixa(_ urls: [URL]) async -> [String: String] {
        let sites = ["gutenberg.pglaf.org", "mirror.cs.odu.edu", "ws-export.wmcloud.org"]
        var chegou = false
        for u in urls where u.scheme == "https" && sites.contains(u.host ?? "") {
            var r = URLRequest(url: u, timeoutInterval: 120)
            r.setValue("LeitorDeLivros/1.0", forHTTPHeaderField: "User-Agent")
            guard let (b, resp) = try? await URLSession.shared.data(for: r) else { continue }
            chegou = true
            if (resp as? HTTPURLResponse)?.statusCode == 200, b.count < 100_000_000, b.starts(with: [0x50, 0x4b]) { return ["dados": b.base64EncodedString()] }
        }
        return ["erro": chegou ? "semarquivo" : "internet"]
    }

    // MARK: janelas, endereços
    func webView(_ w: WKWebView, runJavaScriptAlertPanelWithMessage t: String, initiatedByFrame f: WKFrameInfo, completionHandler: @escaping () -> Void) {
        let a = UIAlertController(title: nil, message: t, preferredStyle: .alert)
        a.addAction(UIAlertAction(title: "OK", style: .default) { _ in completionHandler() })
        mostra(a) { completionHandler() }
    }
    func webView(_ w: WKWebView, runJavaScriptConfirmPanelWithMessage t: String, initiatedByFrame f: WKFrameInfo, completionHandler: @escaping (Bool) -> Void) {
        let a = UIAlertController(title: nil, message: t, preferredStyle: .alert)
        a.addAction(UIAlertAction(title: "Cancelar", style: .cancel) { _ in completionHandler(false) })
        a.addAction(UIAlertAction(title: "Continuar", style: .default) { _ in completionHandler(true) })
        mostra(a) { completionHandler(false) }
    }
    private func mostra(_ a: UIAlertController, senao: () -> Void) { if presentedViewController == nil { present(a, animated: true) } else { senao() } }
    private func fora(_ u: URL?) { if let u, ["https", "http"].contains(u.scheme ?? "") { UIApplication.shared.open(u) } }
    func webView(_ w: WKWebView, createWebViewWith c: WKWebViewConfiguration, for a: WKNavigationAction, windowFeatures f: WKWindowFeatures) -> WKWebView? { fora(a.request.url); return nil }
    func webView(_ w: WKWebView, decidePolicyFor a: WKNavigationAction, decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        if a.targetFrame == nil || ["ledor", "about"].contains(a.request.url?.scheme ?? "") { decisionHandler(.allow) } else { fora(a.request.url); decisionHandler(.cancel) }
    }
    func webViewWebContentProcessDidTerminate(_ w: WKWebView) { abre() }

    // MARK: teste automático, só no simulador: roda web/_teste.js e grava o resultado
    func webView(_ w: WKWebView, didFinish n: WKNavigation!) {
        #if targetEnvironment(simulator)
        guard let u = Bundle.main.url(forResource: "_teste", withExtension: "js", subdirectory: "web"), let js = try? String(contentsOf: u, encoding: .utf8) else { return }
        let saida = FileManager.default.urls(for: .documentDirectory, in: .userDomainMask)[0].appendingPathComponent("teste.json")
        w.callAsyncJavaScript(js, arguments: [:], in: nil, in: .page) { r in
            let t: String
            switch r { case .success(let v): t = v as? String ?? "\(v)"; case .failure(let e): t = "FALHA \(e)" }
            try? t.write(to: saida, atomically: true, encoding: .utf8)
        }
        #endif
    }
}
