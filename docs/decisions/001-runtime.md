# 001 · 실행 경계
[공식 Rust 타깃](https://doc.rust-lang.org/rustc/platform-support/apple-darwin.html)과 [Tauri 준비 사항](https://v2.tauri.app/start/prerequisites/)에 따라 Apple Silicon stable과 Xcode를 쓴다. React와 별도 개발 서버 없이 tsc로 변환한 정적 자산을 WKWebView에 제공한다. 변경 시 pnpm ui로 갱신해야 한다.

[App Server](https://developers.openai.com/codex/app-server/)는 양방향 JSON-RPC로 승인과 스레드를 관리하기 좋지만 연결 수명 및 프로토콜 관리가 필요하다. [SDK](https://developers.openai.com/codex/sdk/)의 TypeScript 런타임을 추가하면 프런트와 권한 프로세스의 경계가 복잡해진다. 첫 어댑터는 [공식 CLI](https://developers.openai.com/codex/noninteractive/)의 exec --json과 표준 입력을 사용한다. 호출마다 프로세스 시작 비용이 든다. 상호작용형 승인 전에는 App Server로 전환을 재평가한다.
