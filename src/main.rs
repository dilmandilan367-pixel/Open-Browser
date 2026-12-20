#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]
use tauri::{Manager, Emitter, LogicalPosition, LogicalSize, WebviewBuilder, WebviewUrl};
use std::sync::atomic::{AtomicUsize, Ordering};
static NEXT: AtomicUsize = AtomicUsize::new(1);

#[tauri::command]
fn show_page(app: tauri::AppHandle, url: String, x: f64, y: f64, w: f64, h: f64) -> Result<(), String> {
    let parsed = url::Url::parse(&url).map_err(|e| e.to_string())?;
    if !matches!(parsed.scheme(), "http" | "https") { return Err("Only HTTP and HTTPS are supported".into()); }
    hide_page(app.clone())?;
    let window = app.get_window("main").ok_or("Missing window")?;
    let label = format!("page-{}", NEXT.fetch_add(1, Ordering::Relaxed));
    let handle = app.clone();
    let builder = WebviewBuilder::new(&label, WebviewUrl::External(parsed))
        .on_navigation(move |u| {
            if matches!(u.scheme(), "http" | "https") {
                let _ = handle.emit("page-url", u.to_string());
                true
            } else { false }
        });
    window.add_child(builder, LogicalPosition::new(x, y), LogicalSize::new(w.max(1.0), h.max(1.0))).map_err(|e| e.to_string())?;
    Ok(())
}
#[tauri::command]
fn hide_page(app: tauri::AppHandle) -> Result<(), String> {
    for (label, view) in app.webviews() {
        if label.starts_with("page-") { view.close().map_err(|e| e.to_string())?; }
    }
    Ok(())
}
#[tauri::command]
fn resize_page(app: tauri::AppHandle, x:f64,y:f64,w:f64,h:f64) -> Result<(),String> {
    for (label, view) in app.webviews() {
        if label.starts_with("page-") {
            view.set_position(LogicalPosition::new(x,y)).map_err(|e|e.to_string())?;
            view.set_size(LogicalSize::new(w.max(1.0),h.max(1.0))).map_err(|e|e.to_string())?;
        }
    }
    Ok(())
}
#[tauri::command]
fn history(app:tauri::AppHandle, action:String) -> Result<(),String> {
    let js = match action.as_str() { "back"=>"history.back()", "forward"=>"history.forward()", "reload"=>"location.reload()", _=>return Err("Invalid action".into()) };
    for (label,view) in app.webviews() {
        if label.starts_with("page-") { view.eval(js).map_err(|e|e.to_string())?; }
    }
    Ok(())
}
mod auth;
mod site_icon;
fn main() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![show_page, hide_page, resize_page, history, auth::google_sign_in, site_icon::site_icon])
        .run(tauri::generate_context!()).expect("error running Open Browser");
}
