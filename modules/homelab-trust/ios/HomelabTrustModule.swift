import ExpoModulesCore
import Foundation
import Security

private let gatewayURL = (Bundle.main.object(forInfoDictionaryKey: "HomelabGatewayOrigin") as? String).flatMap { URL(string: $0) }
private let gatewayHost = gatewayURL?.host ?? ""
private let gatewayPort = gatewayURL?.port ?? 443

private final class GatewayDelegate: NSObject, URLSessionTaskDelegate {
  func urlSession(_ session: URLSession, didReceive challenge: URLAuthenticationChallenge,
                  completionHandler: @escaping (URLSession.AuthChallengeDisposition, URLCredential?) -> Void) {
    let space = challenge.protectionSpace
    guard space.authenticationMethod == NSURLAuthenticationMethodServerTrust,
          space.host == gatewayHost, space.port == gatewayPort,
          let trust = space.serverTrust,
          let file = Bundle.main.url(forResource: "homelab-mobile-ca", withExtension: "cer"),
          let data = try? Data(contentsOf: file),
          let anchor = SecCertificateCreateWithData(nil, data as CFData),
          SecTrustSetPolicies(trust, SecPolicyCreateSSL(true, gatewayHost as CFString)) == errSecSuccess,
          SecTrustSetAnchorCertificates(trust, [anchor] as CFArray) == errSecSuccess,
          SecTrustSetAnchorCertificatesOnly(trust, true) == errSecSuccess,
          SecTrustEvaluateWithError(trust, nil) else {
      completionHandler(.cancelAuthenticationChallenge, nil)
      return
    }
    completionHandler(.useCredential, URLCredential(trust: trust))
  }

  func urlSession(_ session: URLSession, task: URLSessionTask,
                  willPerformHTTPRedirection response: HTTPURLResponse, newRequest request: URLRequest,
                  completionHandler: @escaping (URLRequest?) -> Void) {
    completionHandler(nil)
  }
}

public final class HomelabTrustModule: Module {
  public func definition() -> ModuleDefinition {
    Name("HomelabTrust")
    AsyncFunction("request") { (address: String, method: String, headers: [String: String],
                                body: String?, timeoutMs: Int) async throws -> [String: Any] in
      guard let url = URL(string: address), url.scheme == "https", url.host == gatewayHost,
            (url.port ?? 443) == gatewayPort, url.user == nil, url.password == nil, url.path.hasPrefix("/v1/") else {
        throw URLError(.unsupportedURL)
      }
      var request = URLRequest(url: url)
      request.httpMethod = method
      request.allHTTPHeaderFields = headers
      request.httpBody = body?.data(using: .utf8)
      let config = URLSessionConfiguration.ephemeral
      config.httpShouldSetCookies = false
      config.timeoutIntervalForResource = Double(timeoutMs) / 1000
      request.timeoutInterval = config.timeoutIntervalForResource
      let session = URLSession(configuration: config, delegate: GatewayDelegate(), delegateQueue: nil)
      defer { session.finishTasksAndInvalidate() }
      let (data, response) = try await session.data(for: request)
      guard let http = response as? HTTPURLResponse else { throw URLError(.badServerResponse) }
      return ["status": http.statusCode, "body": String(decoding: data, as: UTF8.self)]
    }
  }
}
