use std::{net::TcpListener, process::Stdio, time::Duration};
use tauri::Manager;
use tokio::{
    process::{Child, Command},
    sync::Mutex,
};

type RuntimeResult<T> = Result<T, String>;

#[derive(Default)]
pub struct LocalRuntime {
    server: Mutex<Option<(Child, String)>>,
}

impl LocalRuntime {
    pub async fn endpoint(&self, app: &tauri::AppHandle) -> RuntimeResult<String> {
        let resources = app
            .path()
            .resource_dir()
            .map_err(|error| error.to_string())?;
        let runtime = resources.join("offline-runtime");
        let runner = runtime.join("ollama/ollama");
        if !runner.is_file() {
            return Ok("http://127.0.0.1:11434".into());
        }

        let mut server = self.server.lock().await;
        if let Some((child, endpoint)) = server.as_mut()
            && matches!(child.try_wait(), Ok(None))
        {
            return Ok(endpoint.clone());
        }

        let address = TcpListener::bind("127.0.0.1:0")
            .and_then(|listener| listener.local_addr())
            .map_err(|error| error.to_string())?;
        let endpoint = format!("http://{address}");
        let mut child = Command::new(runner)
            .arg("serve")
            .env("OLLAMA_HOST", address.to_string())
            .env("OLLAMA_MODELS", runtime.join("models"))
            .env("OLLAMA_NO_CLOUD", "1")
            .env("OLLAMA_NOPRUNE", "1")
            .env("OLLAMA_KEEP_ALIVE", "2m")
            .stdin(Stdio::null())
            .stdout(Stdio::null())
            .stderr(Stdio::null())
            .kill_on_drop(true)
            .spawn()
            .map_err(|error| format!("로컬 모델 실행 실패: {error}"))?;
        let tags = format!("{endpoint}/api/tags");
        for _ in 0..80 {
            if !matches!(child.try_wait(), Ok(None)) {
                return Err("로컬 모델 서버가 시작 중 종료되었습니다.".into());
            }
            if let Ok(output) = Command::new("/usr/bin/curl")
                .args([
                    "--disable",
                    "--noproxy",
                    "*",
                    "--silent",
                    "--fail",
                    "--max-time",
                    "1",
                ])
                .arg(&tags)
                .output()
                .await
                && output.status.success()
            {
                if !String::from_utf8_lossy(&output.stdout).contains("qwen3:4b-instruct") {
                    return Err("설치 파일에 포함된 Qwen3 모델을 찾지 못했습니다.".into());
                }
                *server = Some((child, endpoint.clone()));
                return Ok(endpoint);
            }
            tokio::time::sleep(Duration::from_millis(250)).await;
        }
        Err("로컬 모델 시작 시간이 초과되었습니다.".into())
    }

    pub fn stop(&self) {
        if let Ok(mut server) = self.server.try_lock()
            && let Some((mut child, _)) = server.take()
        {
            let _ = child.start_kill();
        }
    }
}

#[tauri::command]
pub async fn prepare_model(
    app: tauri::AppHandle,
    runtime: tauri::State<'_, LocalRuntime>,
) -> RuntimeResult<()> {
    runtime.endpoint(&app).await.map(|_| ())
}
