# M1 실행 기록
macOS 27.3 (26C62), system_profiler의 Apple M1, uname arm64, Xcode clang 21, Node 26.8.2, pnpm 11.25.0, Codex CLI 0.179.0-alpha.5.1 (ChatGPT 로그인). Rust가 없어 rustup-init SHA256을 대조한 후 작업용 stable 1.100.1을 설치했다. 사용자 셸 설정은 유지했다.

[macOS 번들 안내](https://v2.tauri.app/distribute/macos-application-bundle/)에 따라 로컬 앱은 target/aarch64-apple-darwin/release/bundle/macos에 생성한다. 외부 배포 전 Developer ID Application 서명과 공증 및 stapler 검증이 필요하다. 접근성·화면 녹화·마이크 권한은 현재 요청하지 않는다.

## 단일 공개 DMG 빌드

GitHub 배포판은 같은 Qwen3 4B Instruct 모델의 Q3_K_S 양자화를 사용한다. Q4_K_M보다 파일이 작으며 답변 품질에 차이가 있을 수 있다. Qwen3 GGUF 추론에 쓰지 않는 Ollama MLX 엔진과 별도 양자화 도구는 패키지에서 제외한다. 모델은 첫 실행 전에 이미 DMG에 들어 있다.

빌드 머신에서 Ollama v0.40.25와 `ollama pull qwen3:4b-instruct`로 준비한 참조 저장소를 사용한다. 다음 명령의 모델 다운로드는 배포 파일을 만드는 사람에게만 필요하다.

```sh
mkdir -p work/offline-release
curl --fail --location \
  https://huggingface.co/unsloth/Qwen3-4B-Instruct-2507-GGUF/resolve/a06e946bb6b655725eafa393f4a9745d460374c9/Qwen3-4B-Instruct-2507-Q3_K_S.gguf \
  --output work/offline-release/qwen3-q3-k-s.gguf
python3 scripts/prepare-compact-model.py ~/.ollama/models \
  work/offline-release/qwen3-q3-k-s.gguf work/offline-release/models
bash scripts/build-offline.sh /Applications/Ollama.app work/offline-release/models
```

준비 스크립트는 GGUF의 게시 SHA-256을 확인한다. 빌드 스크립트는 패키지에 넣는 모델 blob을 매니페스트와 대조한다.
