use base64::{Engine as _, engine::general_purpose::STANDARD};
use std::net::{Ipv4Addr, SocketAddr, ToSocketAddrs};
use std::time::Duration;

fn public_ipv4(ip: Ipv4Addr) -> bool {
    let [a,b,c,_]=ip.octets();
    !(a==0 || a==10 || a==127 || a>=224 ||
      (a==100 && (64..=127).contains(&b)) ||
      (a==169 && b==254) || (a==172 && (16..=31).contains(&b)) ||
      (a==192 && (b==168 || (b==0 && (c==0 || c==2)) || (b==88 && c==99))) ||
      (a==198 && ((18..=19).contains(&b) || (b==51 && c==100))) ||
      (a==203 && b==0 && c==113))
}

// Fetch only the visited site's conventional favicon. Pin a public IPv4
// address, disable proxies and redirects, and bound the response size.
#[tauri::command]
pub async fn site_icon(url: String) -> Option<String> {
    let parsed=url::Url::parse(&url).ok()?;
    let port=match parsed.scheme() { "https"=>443, "http"=>80, _=>return None };
    if parsed.port().is_some() || !parsed.username().is_empty() || parsed.password().is_some() { return None; }
    let host=match parsed.host()? { url::Host::Domain(d)=>d.to_owned(), _=>return None };
    if host=="localhost" || [".localhost",".local",".internal",".home"].iter().any(|s|host.ends_with(s)) { return None; }
    let lookup=host.clone();
    let addr=tauri::async_runtime::spawn_blocking(move || -> Option<SocketAddr> {
        let addresses: Vec<_>=(lookup.as_str(),port).to_socket_addrs().ok()?
            .filter(|a|a.is_ipv4()).collect();
        if addresses.is_empty() || addresses.iter().any(|a| match a.ip() {
            std::net::IpAddr::V4(ip)=>!public_ipv4(ip), _=>true
        }) { return None; }
        addresses.first().copied()
    }).await.ok()??;
    let client=reqwest::Client::builder().no_proxy()
        .redirect(reqwest::redirect::Policy::none())
        .timeout(Duration::from_secs(5)).resolve(&host,addr).build().ok()?;
    let target=format!("{}://{}/favicon.ico",parsed.scheme(),host);
    let mut response=client.get(target).send().await.ok()?;
    if !response.status().is_success() || response.content_length().unwrap_or(0)>65536 { return None; }
    let mut data=Vec::new();
    while let Some(chunk)=response.chunk().await.ok()? {
        if data.len()+chunk.len()>65536 { return None; }
        data.extend_from_slice(&chunk);
    }
    let mime=if data.starts_with(&[0,0,1,0]) { "image/x-icon" }
        else if data.starts_with(&[137,80,78,71,13,10,26,10]) { "image/png" }
        else if data.starts_with(&[255,216,255]) { "image/jpeg" }
        else if data.starts_with(b"GIF8") { "image/gif" }
        else if data.len()>=12 && &data[..4]==b"RIFF" && &data[8..12]==b"WEBP" { "image/webp" }
        else { return None; };
    Some(format!("data:{};base64,{}",mime,STANDARD.encode(data)))
}
