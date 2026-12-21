# Personal Agent
M1용 개인 비서의 개발 버전. 현재 검증 범위는 [진행 기록](docs/progress.md)을 기준으로 한다.

## 설치 · 완전 오프라인 DMG

[**완전 오프라인 DMG 다운로드 · v0.2.1**](https://github.com/hjy0221/personal-ai-agent/releases/download/v0.2.1/Personal.Agent_0.2.1_aarch64.dmg)

Apple Silicon Mac과 macOS 14 이상에서 사용합니다. 내려받는 파일은 약 1.8 GiB입니다.

1. 다운로드한 DMG를 엽니다.
2. **Personal Agent**를 **응용 프로그램**으로 끌어 놓고 디스크 이미지를 꺼냅니다.
3. **응용 프로그램**에서 **Personal Agent**를 엽니다. 모델이 준비되면 “안녕”을 보내 연결을 확인할 수 있습니다.

Ollama 실행기와 Qwen3 4B Instruct 모델이 들어 있습니다. 별도 설치, 모델 다운로드, 계정, 터미널 명령 없이 오프라인에서 사용할 수 있습니다. 현재 빌드는 Apple 공증을 받지 않아 macOS에서 실행이 제한될 수 있습니다.

## 완전 오프라인 DMG 빌드

[macOS 빌드 문서](docs/macos.md#단일-공개-dmg-빌드)에서 공개 배포판과 동일한 모델을 검증하고 패키징하는 방법을 확인할 수 있습니다.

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
