use scraper::{Html,Selector};
use serde::Serialize;
use std::time::Duration;

#[derive(Serialize,Debug)]
pub struct SearchResult { title:String, url:String, snippet:String }

fn clean(s:&str,limit:usize) -> String {
    s.split_whitespace().collect::<Vec<_>>().join(" ").chars().take(limit).collect()
}
fn result_url(href:&str) -> Option<String> {
    let base=url::Url::parse("https://html.duckduckgo.com/html/").ok()?;
    let mut u=base.join(href).ok()?;
    let host=u.host_str().unwrap_or("");
    if host=="duckduckgo.com" || host.ends_with(".duckduckgo.com") {
        let dest=u.query_pairs().find(|(k,_)|k=="uddg").map(|(_,v)|v.into_owned())?;
        u=url::Url::parse(&dest).ok()?;
    }
    if !matches!(u.scheme(),"http"|"https") || u.host_str().is_none() ||
       !u.username().is_empty() || u.password().is_some() { return None; }
    Some(u.to_string())
}
fn parse_results(html:&str) -> Vec<SearchResult> {
    let doc=Html::parse_document(html);
    let blocks=Selector::parse(".result").unwrap();
    let link=Selector::parse("a.result__a").unwrap();
    let snippet=Selector::parse(".result__snippet").unwrap();
    let mut results=Vec::new();
    for block in doc.select(&blocks) {
        if block.value().attr("class").unwrap_or("").split_whitespace().any(|c|c=="result--ad") { continue; }
        let Some(a)=block.select(&link).next() else { continue; };
        let Some(url)=a.value().attr("href").and_then(result_url) else { continue; };
        let title=clean(&a.text().collect::<String>(),200);
        if title.is_empty() || results.iter().any(|r:&SearchResult|r.url==url) { continue; }
        let text=block.select(&snippet).next().map(|n|clean(&n.text().collect::<String>(),450)).unwrap_or_default();
        results.push(SearchResult {title,url,snippet:text});
        if results.len()>=20 { break; }
    }
    results
}

fn parse_lite(html:&str) -> Vec<SearchResult> {
    let doc=Html::parse_document(html);
    let rows=Selector::parse("tr").unwrap();
    let link=Selector::parse("a.result-link").unwrap();
    let snippet=Selector::parse(".result-snippet").unwrap();
    let mut results:Vec<SearchResult>=Vec::new();
    for row in doc.select(&rows) {
        if let Some(a)=row.select(&link).next() {
            let Some(url)=a.value().attr("href").and_then(result_url) else { continue; };
            let title=clean(&a.text().collect::<String>(),200);
            if !title.is_empty() && !results.iter().any(|r|r.url==url) {
                results.push(SearchResult {title,url,snippet:String::new()});
                if results.len()>=20 { break; }
            }
        } else if let Some(n)=row.select(&snippet).next() {
            if let Some(last)=results.last_mut() { last.snippet=clean(&n.text().collect::<String>(),450); }
        }
    }
    results
}

async fn fetch_html(client:&reqwest::Client, endpoint:&str, query:&str) -> Option<String> {
    let mut url=url::Url::parse(endpoint).ok()?;
    url.query_pairs_mut().append_pair("q",query);
    let mut response=client.get(url).send().await.ok()?;
    if !response.status().is_success() || response.status().as_u16()==202 { return None; }
    let mut body=Vec::new();
    while let Some(chunk)=response.chunk().await.ok()? {
        if body.len()+chunk.len()>2_000_000 { return None; }
        body.extend_from_slice(&chunk);
    }
    Some(String::from_utf8_lossy(&body).into_owned())
}

#[tauri::command]
pub async fn search_web(query:String) -> Result<Vec<SearchResult>,String> {
    let query=query.trim();
    if query.is_empty() || query.chars().count()>300 { return Err("Enter a search of up to 300 characters.".into()); }
    let client=reqwest::Client::builder().timeout(Duration::from_secs(10))
        .user_agent("OpenBrowser/0.1 (desktop search)")
        .redirect(reqwest::redirect::Policy::none()).build().map_err(|e|e.to_string())?;
    if let Some(html)=fetch_html(&client,"https://html.duckduckgo.com/html/",query).await {
        let results=parse_results(&html);
        if !results.is_empty() { return Ok(results); }
    }
    if let Some(html)=fetch_html(&client,"https://lite.duckduckgo.com/lite/",query).await {
        let results=parse_lite(&html);
        if !results.is_empty() { return Ok(results); }
    }
    Err("DuckDuckGo results are currently unavailable. Retry or open the search on DuckDuckGo.".into())
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn parses_lite_results() {
        let html=r#"<table><tr><td><a class="result-link" href="https://example.org/">Example</a></td></tr>
        <tr><td class="result-snippet">A sample</td></tr></table>"#;
        let r=parse_lite(html);
        assert_eq!(r.len(),1);
        assert_eq!(r[0].snippet,"A sample");
    }
    #[test]
    fn parses_direct_and_redirected_results() {
        let html=r#"<div class="result"><a class="result__a" href="//duckduckgo.com/l/?uddg=https%3A%2F%2Fexample.com%2F">Example</a><div class="result__snippet">A <b>sample</b> result</div></div>
        <div class="result"><a class="result__a" href="https://example.org/page">Another</a></div>
        <div class="result"><a class="result__a" href="javascript:alert(1)">Bad</a></div>"#;
        let r=parse_results(html);
        assert_eq!(r.len(),2);
        assert_eq!(r[0].url,"https://example.com/");
        assert_eq!(r[0].snippet,"A sample result");
        assert_eq!(r[1].url,"https://example.org/page");
    }
}
