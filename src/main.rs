#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]
use tauri::{Manager, Emitter, LogicalPosition, LogicalSize, WebviewBuilder, WebviewUrl};
use tauri::webview::{NewWindowResponse, PageLoadEvent};
use std::sync::Mutex;

#[derive(Clone,Copy)]
struct Bounds { x:f64,y:f64,w:f64,h:f64 }
struct VideoSession { label:String, bounds:Bounds, was_fullscreen:bool }
struct BrowserState { active:Option<String>, bounds:Option<Bounds>, video:Option<VideoSession>, tokens:Vec<(String,String)> }
static BROWSER:Mutex<BrowserState>=Mutex::new(BrowserState { active:None,bounds:None,video:None,tokens:Vec::new() });

fn page_label(tab_id:u64) -> String { format!("page-{tab_id}") }
fn web_url(input:&str) -> Result<url::Url,String> {
    let u=url::Url::parse(input).map_err(|e|e.to_string())?;
    if !matches!(u.scheme(),"http"|"https") || !u.username().is_empty() || u.password().is_some() {
        return Err("Only HTTP and HTTPS addresses without credentials are supported.".into());
    }
    Ok(u)
}
fn place(view:&tauri::Webview, b:Bounds) -> Result<(),String> {
    view.set_position(LogicalPosition::new(b.x,b.y)).map_err(|e|e.to_string())?;
    view.set_size(LogicalSize::new(b.w.max(1.0),b.h.max(1.0))).map_err(|e|e.to_string())
}
fn fit_video(app:&tauri::AppHandle) -> Result<(),String> {
    let label=BROWSER.lock().map_err(|e|e.to_string())?.video.as_ref().map(|v|v.label.clone());
    if let Some(label)=label {
        let window=app.get_window("main").ok_or("Missing window")?;
        if let Some(view)=app.webviews().get(&label) {
            view.set_position(LogicalPosition::new(0,0)).map_err(|e|e.to_string())?;
            view.set_size(window.inner_size().map_err(|e|e.to_string())?).map_err(|e|e.to_string())?;
        }
    }
    Ok(())
}
fn leave_video(app:&tauri::AppHandle) -> Result<(),String> {
    let session=BROWSER.lock().map_err(|e|e.to_string())?.video.take();
    if let Some(session)=session {
        let window=app.get_window("main").ok_or("Missing window")?;
        let result=window.set_fullscreen(session.was_fullscreen).map_err(|e|e.to_string());
        if let Some(view)=app.webviews().get(&session.label) { let _=place(view,session.bounds); }
        result?;
    }
    Ok(())
}
fn hide_views(app:&tauri::AppHandle) -> Result<(),String> {
    leave_video(app)?;
    for (label,view) in app.webviews() {
        if label.starts_with("page-") { view.hide().map_err(|e|e.to_string())?; }
    }
    let mut state=BROWSER.lock().map_err(|e|e.to_string())?;
    state.active=None;state.bounds=None;
    Ok(())
}

// WebView2 creation must run from an async command on Windows.
#[tauri::command]
async fn show_page(app:tauri::AppHandle,tab_id:u64,url:String,navigate:bool,
                   x:f64,y:f64,w:f64,h:f64) -> Result<(),String> {
    let parsed=web_url(&url)?;
    hide_views(&app)?;
    let label=page_label(tab_id);
    let bounds=Bounds{x,y,w,h};
    if let Some(view)=app.webviews().get(&label).cloned() {
        place(&view,bounds)?;
        if navigate { view.navigate(parsed).map_err(|e|e.to_string())?; }
        view.show().map_err(|e|e.to_string())?;
    } else {
        let window=app.get_window("main").ok_or("Missing window")?;
        let token=format!("{:016x}{:016x}",rand::random::<u64>(),rand::random::<u64>());
        let bridge=include_str!("video-bridge.js").replace("__VIDEO_TOKEN__",&token);
        let nav_app=app.clone();let nav_label=label.clone();
        let popup_app=app.clone();let popup_label=label.clone();
        let load_app=app.clone();let load_label=label.clone();
        let title_app=app.clone();let title_label=label.clone();
        let builder=WebviewBuilder::new(&label,WebviewUrl::External(parsed))
            .initialization_script(bridge)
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
            .on_document_title_changed(move |_,title| {
                let _=title_app.emit("page-title",serde_json::json!({"label":title_label,"title":title}));
            });
        window.add_child(builder,LogicalPosition::new(x,y),LogicalSize::new(w.max(1.0),h.max(1.0)))
            .map_err(|e|e.to_string())?;
        BROWSER.lock().map_err(|e|e.to_string())?.tokens.push((label.clone(),token));
    }
    let mut state=BROWSER.lock().map_err(|e|e.to_string())?;
    state.active=Some(label);state.bounds=Some(bounds);
    Ok(())
}
#[tauri::command]
fn hide_page(app:tauri::AppHandle) -> Result<(),String> {
    hide_views(&app)?;
    if let Some(shell)=app.webviews().get("main") { let _=shell.set_focus(); }
    Ok(())
}
#[tauri::command]
fn close_page(app:tauri::AppHandle,tab_id:u64) -> Result<(),String> {
    let label=page_label(tab_id);
    let is_active=BROWSER.lock().map_err(|e|e.to_string())?.active.as_deref()==Some(label.as_str());
    if is_active {
        leave_video(&app)?;
        let mut state=BROWSER.lock().map_err(|e|e.to_string())?;
        state.active=None;state.bounds=None;
    }
    if let Some(view)=app.webviews().get(&label) { view.close().map_err(|e|e.to_string())?; }
    BROWSER.lock().map_err(|e|e.to_string())?.tokens.retain(|(l,_)|l!=&label);
    Ok(())
}
#[tauri::command]
fn resize_page(app:tauri::AppHandle,tab_id:u64,x:f64,y:f64,w:f64,h:f64) -> Result<(),String> {
    let label=page_label(tab_id);
    let bounds=Bounds{x,y,w,h};
    {
        let mut state=BROWSER.lock().map_err(|e|e.to_string())?;
        if state.active.as_deref()!=Some(label.as_str()) || state.video.is_some() { return Ok(()); }
        state.bounds=Some(bounds);
    }
    if let Some(view)=app.webviews().get(&label) { place(view,bounds)?; }
    Ok(())
}
#[tauri::command]
fn reload_page(app:tauri::AppHandle,tab_id:u64) -> Result<(),String> {
    let view=app.webviews().get(&page_label(tab_id)).cloned().ok_or("Page is unavailable")?;
    view.reload().map_err(|e|e.to_string())
}

// The only command exposed to remote pages. It can resize only the active page.
#[tauri::command]
fn video_fullscreen(webview:tauri::Webview,app:tauri::AppHandle,active:bool,token:String) -> Result<(),String> {
    let label=webview.label().to_string();
    if !label.starts_with("page-") { return Err("Not a browser page".into()); }
    let bounds={
        let state=BROWSER.lock().map_err(|e|e.to_string())?;
        if state.active.as_deref()!=Some(label.as_str()) ||
           !state.tokens.iter().any(|(l,t)|l==&label && t==&token) {
            return Err("Page is not authorized for fullscreen".into());
        }
        if active && state.video.is_some() { return Ok(()); }
        if !active && state.video.is_none() { return Ok(()); }
        state.bounds.ok_or("Page bounds unavailable")?
    };
    if !active { return leave_video(&app); }
    let window=app.get_window("main").ok_or("Missing window")?;
    let was_fullscreen=window.is_fullscreen().map_err(|e|e.to_string())?;
    BROWSER.lock().map_err(|e|e.to_string())?.video=Some(VideoSession{label,bounds,was_fullscreen});
    if let Err(err)=window.set_fullscreen(true) {
        let _=leave_video(&app);return Err(err.to_string());
    }
    if let Err(err)=fit_video(&app) {
        let _=leave_video(&app);return Err(err);
    }
    Ok(())
}
#[tauri::command]
fn window_action(window:tauri::Window,action:String) -> Result<(),String> {
    if window.label()!="main" { return Err("Invalid window".into()); }
    let result=match action.as_str() {
        "close"=>window.close(),
        "minimize"=>window.minimize(),
        "maximize"=>if window.is_maximized().map_err(|e|e.to_string())? { window.unmaximize() } else { window.maximize() },
        _=>return Err("Invalid window action".into())
    };
    result.map_err(|e|e.to_string())
}
#[tauri::command]
fn open_external(url:String) -> Result<(),String> {
    let u=web_url(&url)?;
    webbrowser::open(u.as_str()).map_err(|e|e.to_string())
}
mod auth;
mod site_icon;
mod weather;
fn main() {
    tauri::Builder::default()
        .on_window_event(|window,event| {
            if window.label()=="main" && matches!(event,tauri::WindowEvent::Resized(_)) {
                let _=fit_video(window.app_handle());
            }
        })
        .invoke_handler(tauri::generate_handler![show_page,hide_page,close_page,resize_page,reload_page,
            video_fullscreen,window_action,open_external,auth::google_sign_in,site_icon::site_icon,weather::weather_lookup,weather::weather_current])
        .run(tauri::generate_context!()).expect("error running Open Browser");
}
