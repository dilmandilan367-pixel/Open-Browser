#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]
use tauri::{Manager, Emitter, LogicalPosition, LogicalSize, WebviewBuilder, WebviewUrl};
use tauri::webview::{NewWindowResponse, PageLoadEvent};

fn page_label(tab_id: u64) -> String { format!("page-{tab_id}") }
fn web_url(input: &str) -> Result<url::Url, String> {
    let u=url::Url::parse(input).map_err(|e|e.to_string())?;
    if !matches!(u.scheme(),"http"|"https") || !u.username().is_empty() || u.password().is_some() {
        return Err("Only HTTP and HTTPS addresses without credentials are supported.".into());
    }
    Ok(u)
}

// Creating a WebView2 child from a synchronous command can deadlock on Windows.
#[tauri::command]
async fn show_page(app: tauri::AppHandle, tab_id: u64, url: String, navigate: bool,
                   x: f64, y: f64, w: f64, h: f64) -> Result<(), String> {
    let parsed=web_url(&url)?;
    hide_views(&app)?;
    let label=page_label(tab_id);
    if let Some(view)=app.webviews().get(&label).cloned() {
        view.set_position(LogicalPosition::new(x,y)).map_err(|e|e.to_string())?;
        view.set_size(LogicalSize::new(w.max(1.0),h.max(1.0))).map_err(|e|e.to_string())?;
        if navigate { view.navigate(parsed).map_err(|e|e.to_string())?; }
        view.show().map_err(|e|e.to_string())?;
        return Ok(());
    }
    let window=app.get_window("main").ok_or("Missing window")?;
    let nav_app=app.clone(); let nav_label=label.clone();
    let popup_app=app.clone(); let popup_label=label.clone();
    let load_app=app.clone(); let load_label=label.clone();
    let builder=WebviewBuilder::new(&label,WebviewUrl::External(parsed))
        .on_navigation(move |u| {
            if u.as_str()=="about:blank" { return true; }
            if web_url(u.as_str()).is_err() { return false; }
            let _=nav_app.emit("page-url",serde_json::json!({"label":nav_label,"url":u.as_str()}));
            true
        })
        .on_new_window(move |u,_| {
            if web_url(u.as_str()).is_ok() {
                let _=popup_app.emit("open-tab",serde_json::json!({"label":popup_label,"url":u.as_str()}));
            }
            NewWindowResponse::Deny
        })
        .on_page_load(move |_,payload| {
            let loading=matches!(payload.event(),PageLoadEvent::Started);
            let _=load_app.emit("page-load",serde_json::json!({"label":load_label,"loading":loading}));
        })
        .on_document_title_changed({
            let title_app=app.clone(); let title_label=label.clone();
            move |_,title| { let _=title_app.emit("page-title",serde_json::json!({"label":title_label,"title":title})); }
        });
    window.add_child(builder,LogicalPosition::new(x,y),LogicalSize::new(w.max(1.0),h.max(1.0)))
        .map_err(|e|e.to_string())?;
    Ok(())
}
fn hide_views(app: &tauri::AppHandle) -> Result<(),String> {
    for (label,view) in app.webviews() {
        if label.starts_with("page-") { view.hide().map_err(|e|e.to_string())?; }
    }
    Ok(())
}
#[tauri::command]
fn hide_page(app: tauri::AppHandle) -> Result<(),String> {
    hide_views(&app)?;
    if let Some(shell)=app.webviews().get("main") { let _=shell.set_focus(); }
    Ok(())
}
#[tauri::command]
fn close_page(app:tauri::AppHandle,tab_id:u64) -> Result<(),String> {
    if let Some(view)=app.webviews().get(&page_label(tab_id)).cloned() {
        view.close().map_err(|e|e.to_string())?;
    }
    Ok(())
}
#[tauri::command]
fn resize_page(app:tauri::AppHandle,tab_id:u64,x:f64,y:f64,w:f64,h:f64) -> Result<(),String> {
    if let Some(view)=app.webviews().get(&page_label(tab_id)).cloned() {
        view.set_position(LogicalPosition::new(x,y)).map_err(|e|e.to_string())?;
        view.set_size(LogicalSize::new(w.max(1.0),h.max(1.0))).map_err(|e|e.to_string())?;
    }
    Ok(())
}
#[tauri::command]
fn reload_page(app:tauri::AppHandle,tab_id:u64) -> Result<(),String> {
    let view=app.webviews().get(&page_label(tab_id)).cloned().ok_or("Page is unavailable")?;
    view.reload().map_err(|e|e.to_string())
}
#[tauri::command]
fn open_external(url:String) -> Result<(),String> {
    let u=web_url(&url)?;
    webbrowser::open(u.as_str()).map_err(|e|e.to_string())
}
mod auth;
mod site_icon;
mod search;
fn main() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![show_page,hide_page,close_page,resize_page,reload_page,
            open_external,auth::google_sign_in,site_icon::site_icon,search::search_web])
        .run(tauri::generate_context!()).expect("error running Open Browser");
}
