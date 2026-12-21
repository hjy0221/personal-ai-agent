# 진행 기록
## Phase 0
빈 디렉터리에서 git init -b main 실행. Cargo.toml, src-tauri, src, scripts, .github/workflows, 문서와 lockfile을 작성했다. 단일 패키지와 정적 TS를 선택했다. docs/macos.md와 decisions/001-runtime.md에 환경과 선택 근거를 기록했다.

uname -m, sw_vers, system_profiler SPHardwareDataType, xcode-select -p, xcrun clang --version, node -v, pnpm -v, codex --version, codex login status로 확인했다. 기본 네트워크에서 DNS 실패 후 승인된 다운로드로 해결했다. pnpm install, pnpm tauri icon mark.svg 실행. TS5011로 초기 빌드 중단 후 rootDir을 src로 고정했다. bash scripts/test.sh의 fmt, Clippy -D warnings, cargo test (1건), cargo build, tsc --noEmit 통과. pnpm tauri dev 실행 및 file로 Mach-O arm64 확인. 원격 CI는 미실행.

개발 앱 이름으로 GUI 도구에서 직접 조회되지 않아 status에 진단 로그를 추가했다. 개발 재시작 후 WebView IPC ready 확인. pnpm tauri build --target aarch64-apple-darwin으로 APP 생성, 내부 실행 파일 arm64 확인. 다음은 Codex 읽기 전용 어댑터다.

Phase 0 DMG도 생성 및 hdiutil verify 통과. 후속 빌드가 같은 버전 경로를 갱신한다.

## Phase 1 · 부분 검증
src-tauri/src/agent.rs와 main.rs, Cargo.toml, src/index.html, src/main.ts, tests/events.jsonl 변경. ADR 001의 CLI 방식으로 비동기 프로세스, 임시 디렉터리, 단일 작업, 중단과 제한 시간, 두 문답 문맥, 확인창과 IPC Channel을 연결했다. 중단 직후 새 작업이 이전 작업과 겹치지 않도록 watch 신호와 슬롯 해제를 분리했다.

codex exec --help와 옵션 조합 --version 확인. cargo fmt 후 bash scripts/test.sh 통과. native와 fixture 2건 중 후자는 /bin/cat으로 JSONL을 전달하여 잘못된 이벤트, 실패 이벤트, 명령 출력 필터링 및 메시지 추출을 검사했다. pnpm tauri dev 재시작 후 WebView IPC ready 확인. 실제 모델 사용량이 발생하는 테스트는 보류했다. 실제 계정 응답, 취소 시 하위 프로세스 종료, 제한 시간과 GUI 상호작용의 통합 검증이 남았다. 이후 Phase 2~11은 미구현이다.
CI=true bash scripts/build.sh로 APP 및 DMG 재생성. hdiutil verify 성공. 패키지 앱을 직접 열어 macos · aarch64 및 로컬 엔진 준비 완료 표시와 입력 후 새 대화 초기화를 확인했다. 외부 전송은 하지 않았다.

## 로컬 모델 전환
사용자 요청에 따라 Codex 경로를 제거하고 Qwen3 4B Instruct 한 개에 연결했다. Rust에서 루프백 HTTP로 요청하고 Ollama의 JSONL 답변을 기존 Tauri 채널로 표시한다. 예약 실행과 도구 호출은 후속 단계다.

Ollama 0.40.25를 작업 폴더에서 실행하고 Apple M1 Metal을 확인했다. qwen3:4b-instruct 다운로드 및 SHA256 확인을 마쳤다. /api/chat 직접 요청에서 LOCAL_OK를 받았고, ARM64 배포 앱에서 한국어 입력에 “로컬 확인”이 표시되는 것을 확인했다. bash scripts/test.sh의 검사와 2개 테스트, APP 및 DMG 재빌드, hdiutil verify 통과. 로컬 서버 재시작은 scripts/serve-local.sh를 사용한다.

한국어 답변이 장황하다는 피드백을 반영했다. 화면 라벨을 모델 입력에서 제거하고 system, user, assistant 역할로 전달한다. 기본 응답을 한두 문장으로 요청하되 상세 요청을 허용한다. 대화 역할 회귀 테스트를 포함한 3개 테스트와 ARM64 번들 빌드 통과. 같은 2턴을 로컬 API에서 재현해 마지막 질문의 답변이 두 문장으로 나온 것을 확인했다.

## 사용자 관리 장기 기억
장기 기억에 선호와 업무 맥락을 명시적으로 저장·편집·삭제할 수 있다. Tauri 웹뷰의 앱별 영구 저장소를 사용한다. 저장된 메모는 로컬 Ollama 요청에 별도 메시지로 전달한다. 현재 대화의 초기화와 저장된 메모의 삭제는 별도 동작이다. 자동 기억 추출과 검색은 아직 구현되지 않았다.

Rust·TypeScript 검사와 3개 테스트 통과. 샌드박스 내 Tauri 파일 감시 오류는 승인된 재빌드로 해결했다. ARM64 APP과 DMG를 생성했으며 hdiutil verify를 실행했다. 사용자가 이전 앱에서 대화 중이라 실행 중인 앱은 종료하지 않았다. 업데이트 앱 재실행 후 기억 저장·복원은 GUI에서 아직 확인하지 못했다.

## 자율 실행 첫 기능
사용자가 선택한 UTF-8 텍스트(최대 8,000바이트)를 명시한 목표에 따라 Qwen3가 분석한다. 계획 작성과 문서 검토를 별도 요청으로 실행하고 화면에 진행과 결과를 표시한다. 두 단계에 공통으로 180초 제한과 중지를 적용한다. 문서 내용은 참고 데이터로 전달되며 실행 도구는 연결하지 않았다. src-tauri/src/agent.rs, src-tauri/src/main.rs, src/index.html, src/main.ts를 변경했다. 일반 검증 3건 통과. 로컬 추론 테스트에서 회의록의 12월 28일 출시 일정을 찾는 것을 확인했다. 다음 범위는 선택 자료의 예약 검토 및 제한된 파일·브라우저·앱 작업이다.

## 완전 오프라인 DMG
Qwen3 4B Instruct 모델과 Ollama v0.40.25 실행기 및 라이선스를 한 DMG에 포함했다. 패키지 빌드 시 모델 매니페스트가 참조하는 blob의 SHA-256을 확인한다. macOS 앱은 모델이 포함되어 있으면 자체 루프백 주소에 Ollama를 실행하고, 준비 확인 후 채팅을 활성화한다. Rust·TypeScript 검사와 기존 자동 테스트를 실행했다. 패키지 앱에서 새 한국어 질문에 내장 모델이 답한 것을 확인했다. ARM64 v0.2.0 DMG는 2.50 GiB로 GitHub Release 단일 파일 한도를 초과한다. 이 Mac에는 Developer ID 인증서가 없어 공증은 수행하지 않았다.

오프라인 DMG의 체크섬이 유효했다. 패키지 앱에 내장된 모델은 복사 가능한 앱 번들에서 한국어로 답했다. 읽기 전용으로 마운트한 DMG 안에서 실행기를 직접 기동하면 Ollama가 모델 API에서 HTTP 500을 반환했다. 설치 후 사용하려면 DMG에서 앱을 응용 프로그램으로 복사해야 한다.

공개 파일 분석 화면 두 장에서 제목 표시줄과 제어 아이콘을 제외했다. 이후 공개 스크린샷 기준을 AGENTS.md에 추가했다.

## 단일 공개 DMG v0.2.1
Qwen3 4B Instruct의 Q3_K_S 모델을 고정된 원본 리비전에서 받았다. 게시된 SHA-256과 크기를 확인해 같은 태그로 읽을 수 있는 독립 모델 저장소를 만들었다. GGUF 추론에 쓰지 않는 MLX 라이브러리와 별도 양자화 실행기를 패키지에서 제외했다. 산출물은 1,936,117,738바이트이며 DMG 체크섬 검증을 통과했다. Rust·TypeScript 검사와 일반 테스트 3건을 통과했다. ARM64 패키지 앱을 실행해 내장 모델의 한국어 응답을 확인했다. Apple 공증은 적용하지 않았다.
