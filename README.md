# Personal Agent
M1용 개인 비서의 개발 버전. 현재 검증 범위는 [진행 기록](docs/progress.md)을 기준으로 한다.

## 설치 · 완전 오프라인 DMG

Apple Silicon Mac과 macOS 14 이상에서 사용합니다.

1. `Personal Agent_0.2.0_aarch64.dmg`를 엽니다.
2. **Personal Agent**를 **응용 프로그램**에 끌어 놓은 다음 DMG를 추출합니다.
3. **응용 프로그램**에서 **Personal Agent**를 엽니다. 모델이 준비되면 “안녕”을 보내 연결을 확인할 수 있습니다.

Ollama 실행기와 Qwen3 4B Instruct 모델이 포함되어 있습니다. 설치 후 인터넷 연결, 계정, 터미널 명령 없이 사용할 수 있습니다.

**다운로드 상태** · 오프라인 DMG는 2.50 GiB로 GitHub Release의 단일 파일 한도를 초과합니다. 공개 다운로드는 아직 제공하지 않습니다. 아래 절차로 DMG를 빌드할 수 있습니다. 현재 빌드는 Apple 공증이 적용되지 않아 macOS가 실행을 제한할 수 있습니다.

## 완전 오프라인 DMG 빌드

오프라인 패키지는 공식 Ollama v0.40.25의 실행 파일과 Qwen3 4B Instruct 모델을 함께 담습니다. 사용자는 DMG에서 앱을 응용 프로그램으로 옮기고 실행하면 됩니다. 설치와 사용 중 모델을 내려받거나 Ollama를 따로 실행할 필요가 없습니다. 앱이 종료되면 전용 Ollama 프로세스도 종료됩니다.

빌드 머신에서 공식 Ollama 앱을 설치하고 `qwen3:4b-instruct`를 한 번 받은 뒤, Python 3가 있는 상태로 아래 명령을 실행합니다. 두 번째 인수는 모델 저장 경로입니다.

```sh
bash scripts/setup.sh
bash scripts/build-offline.sh /Applications/Ollama.app ~/.ollama/models
```

생성된 DMG는 `target/aarch64-apple-darwin/release/bundle/dmg/`에 있습니다. 서명 및 공증은 배포 환경의 Developer ID 설정을 사용합니다.

## 예시 · 회의 메모 분석

**자율 실행 · 텍스트 파일 분석**에서 [예시 회의 메모](examples/meeting-notes.txt)를 선택합니다. 목표에 “결정 사항과 후속 작업을 정리해 줘”를 입력한 뒤 **작업 시작**을 누릅니다. 앱은 계획을 작성하고 문서에서 출시 날짜와 담당자별 할 일을 확인해 결과를 보여 줍니다.

![Personal Agent의 파일 분석 화면](docs/images/file-analysis.png)

[실제 로컬 분석 결과 스크린샷](docs/images/analysis-result.png)

## 소스에서 실행

Apple Silicon용 Xcode CLI, Rust stable (rustfmt와 Clippy 포함), Node 26, pnpm 11을 준비합니다. 개발 중에는 Ollama를 따로 실행하고 `ollama pull qwen3:4b-instruct`로 모델을 준비합니다. 저장소를 복제한 뒤 아래 명령을 프로젝트 루트에서 실행합니다.

```sh
bash scripts/setup.sh
bash scripts/test.sh
pnpm tauri dev
```

[환경과 패키지 경로](docs/macos.md) · [설계](docs/architecture.md) · [보안](docs/security.md) · [단계](docs/roadmap.md) · [요청 원문](docs/requirements.md)

## 로컬 대화

설치한 앱은 내장 Ollama를 시작하고 이 Mac에서 Qwen3 4B Instruct로 답합니다. 직전 두 문답은 앱 메모리에 유지되며 **새 대화**로 초기화할 수 있습니다. 요청 대기 제한은 180초입니다.

## 장기 기억

작업 공간 아래 **장기 기억**을 펼쳐 답변에 반영할 선호나 업무 맥락을 적고 저장한다. 앱을 다시 열어도 이 앱의 로컬 저장소에서 불러온다. **새 대화**는 현재 대화만 초기화한다. 저장한 선호를 없애려면 **저장 내용 지우기**를 사용한다. 비밀번호나 API 키는 여기에 저장하지 않는다.

## 자율 실행

**자율 실행 · 텍스트 파일 분석**을 펼쳐 목표를 적고 UTF-8 텍스트 파일을 선택한 뒤 **작업 시작**을 누른다. 예를 들어 “회의 메모에서 결정 사항과 담당자를 뽑아 줘”라고 입력한다. 최대 8,000바이트의 선택된 파일로 계획과 결과를 표시하며, 실행 중에는 **중지**를 누를 수 있다.

## 라이선스

앱 소스는 [MIT 라이선스](LICENSE)로 공개합니다. Ollama와 Qwen3에는 각 프로젝트의 라이선스가 적용됩니다. 오프라인 DMG에는 해당 라이선스 사본이 포함됩니다.
