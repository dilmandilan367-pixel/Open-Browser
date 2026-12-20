use base64::{Engine as _, engine::general_purpose::URL_SAFE_NO_PAD};
use rand::{RngCore, rngs::OsRng};
use sha2::{Digest, Sha256};
use std::{io::{Read,Write}, net::TcpListener, time::{Duration,Instant}};
use serde::Serialize;
#[derive(Serialize)]
pub struct Profile { name: String, email: String }
fn random() -> String {
    let mut b=[0u8;32]; OsRng.fill_bytes(&mut b); URL_SAFE_NO_PAD.encode(b)
}
#[tauri::command]
pub async fn google_sign_in(client_id: String, client_secret: Option<String>) -> Result<Profile,String> {
    let client_id=client_id.trim().to_string();
    let prefix=client_id.strip_suffix(".apps.googleusercontent.com").ok_or("Enter a Google Desktop OAuth client ID.")?;
    if prefix.is_empty() || !prefix.chars().all(|c| c.is_ascii_alphanumeric() || c=='-' || c=='_') {
        return Err("Enter a valid Google Desktop OAuth client ID.".into());
    }
    let listener=TcpListener::bind("127.0.0.1:0").map_err(|e|e.to_string())?;
    listener.set_nonblocking(true).map_err(|e|e.to_string())?;
    let redirect=format!("http://127.0.0.1:{}/",listener.local_addr().map_err(|e|e.to_string())?.port());
    let verifier=random(); let state=random();
    let challenge=URL_SAFE_NO_PAD.encode(Sha256::digest(verifier.as_bytes()));
    let mut auth=url::Url::parse("https://accounts.google.com/o/oauth2/v2/auth").unwrap();
    auth.query_pairs_mut().extend_pairs([
        ("client_id",client_id.as_str()),("redirect_uri",redirect.as_str()),
        ("response_type","code"),("scope","openid email profile"),("state",state.as_str()),
        ("code_challenge",challenge.as_str()),("code_challenge_method","S256")
    ]);
    webbrowser::open(auth.as_str()).map_err(|e|e.to_string())?;
    let expected=state.clone();
    let code=tauri::async_runtime::spawn_blocking(move || -> Result<String,String> {
        let deadline=Instant::now()+Duration::from_secs(180);
        while Instant::now()<deadline {
            match listener.accept() {
                Ok((mut stream,_)) => {
                    stream.set_read_timeout(Some(Duration::from_secs(3))).map_err(|e|e.to_string())?;
                    let mut buf=[0u8;8192]; let n=stream.read(&mut buf).map_err(|e|e.to_string())?;
                    let request=String::from_utf8_lossy(&buf[..n]);
                    let target=request.split_whitespace().nth(1).unwrap_or("/");
                    let parsed=url::Url::parse(&format!("http://localhost{}",target)).map_err(|e|e.to_string())?;
                    let pairs:std::collections::HashMap<_,_>=parsed.query_pairs().into_owned().collect();
                    let valid=pairs.get("state")==Some(&expected);
                    let body=if valid {"Sign-in received. You can return to Open Browser."} else {"Invalid sign-in response."};
                    let _=write!(stream,"HTTP/1.1 200 OK\r\nContent-Type: text/plain\r\nConnection: close\r\nContent-Length: {}\r\n\r\n{}",body.len(),body);
                    if valid { return pairs.get("code").cloned().ok_or_else(||"Sign-in was cancelled".into()); }
                }
                Err(e) if e.kind()==std::io::ErrorKind::WouldBlock => std::thread::sleep(Duration::from_millis(100)),
                Err(e) => return Err(e.to_string())
            }
        }
        Err("Sign-in timed out".into())
    }).await.map_err(|e|e.to_string())??;
    let client=reqwest::Client::new();
    let mut form=vec![("client_id",client_id),("code",code),("code_verifier",verifier),("redirect_uri",redirect),("grant_type","authorization_code".into())];
    if let Some(secret)=client_secret.filter(|s| !s.trim().is_empty()) {
        form.push(("client_secret",secret));
    } else if let Ok(secret)=std::env::var("OPEN_BROWSER_GOOGLE_CLIENT_SECRET") {
        form.push(("client_secret",secret));
    }
    let token:serde_json::Value=client.post("https://oauth2.googleapis.com/token").form(&form).send().await.map_err(|e|e.to_string())?.error_for_status().map_err(|e|e.to_string())?.json().await.map_err(|e|e.to_string())?;
    let access=token["access_token"].as_str().ok_or("No access token")?;
    let profile:serde_json::Value=client.get("https://openidconnect.googleapis.com/v1/userinfo").bearer_auth(access).send().await.map_err(|e|e.to_string())?.error_for_status().map_err(|e|e.to_string())?.json().await.map_err(|e|e.to_string())?;
    Ok(Profile { name:profile["name"].as_str().unwrap_or("Google user").into(), email:profile["email"].as_str().unwrap_or("").into() })
}
