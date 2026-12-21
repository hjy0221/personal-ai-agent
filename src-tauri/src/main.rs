mod agent;
mod runtime;
use tauri::Manager;
fn main() {
    tauri::Builder::default()
        .manage(agent::Job::default())
        .manage(runtime::LocalRuntime::default())
        .invoke_handler(tauri::generate_handler![
            status,
            agent::ask,
            agent::cancel,
            agent::run_text_task,
            runtime::prepare_model
        ])
        .build(tauri::generate_context!())
        .expect("desktop startup")
        .run(|app, event| {
            if matches!(event, tauri::RunEvent::Exit) {
                app.state::<runtime::LocalRuntime>().stop();
            }
        });
}
#[tauri::command]
fn status() -> String {
    eprintln!("WebView IPC ready");
    format!("{} · {}", std::env::consts::OS, std::env::consts::ARCH)
}
#[test]
fn native() {
    assert_eq!(status(), "macos · aarch64");
}
