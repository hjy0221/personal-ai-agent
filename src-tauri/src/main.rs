mod agent;
fn main() {
    tauri::Builder::default()
        .manage(agent::Job::default())
        .invoke_handler(tauri::generate_handler![
            status,
            agent::ask,
            agent::cancel,
            agent::run_text_task
        ])
        .run(tauri::generate_context!())
        .expect("desktop startup");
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
