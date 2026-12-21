# M1 실행 기록
macOS 27.3 (26C62), system_profiler의 Apple M1, uname arm64, Xcode clang 21, Node 26.8.2, pnpm 11.25.0, Codex CLI 0.179.0-alpha.5.1 (ChatGPT 로그인). Rust가 없어 rustup-init SHA256을 대조한 후 작업용 stable 1.100.1을 설치했다. 사용자 셸 설정은 유지했다.

[macOS 번들 안내](https://v2.tauri.app/distribute/macos-application-bundle/)에 따라 로컬 앱은 target/aarch64-apple-darwin/release/bundle/macos에 생성한다. 외부 배포 전 Developer ID Application 서명과 공증 및 stapler 검증이 필요하다. 접근성·화면 녹화·마이크 권한은 현재 요청하지 않는다.
