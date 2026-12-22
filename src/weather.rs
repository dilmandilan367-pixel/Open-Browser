use serde::{Deserialize,Serialize};
use std::{sync::OnceLock,time::Duration};

fn client() -> &'static reqwest::Client {
    static CLIENT:OnceLock<reqwest::Client>=OnceLock::new();
    CLIENT.get_or_init(||reqwest::Client::builder().timeout(Duration::from_secs(10))
        .user_agent("OpenBrowser/0.1").build().expect("weather HTTP client"))
}
#[derive(Debug,Clone,Serialize,Deserialize)]
pub struct Place {
    name:String, latitude:f64, longitude:f64, country:Option<String>, admin1:Option<String>,
}
#[derive(Deserialize)]
struct Places { #[serde(default)] results:Vec<Place> }
#[derive(Deserialize)]
struct Forecast { current:Conditions }
#[derive(Debug,Clone,Serialize,Deserialize)]
pub struct Conditions { temperature_2m:f64, weather_code:u16, is_day:u8 }

fn valid_coordinates(lat:f64,lon:f64) -> bool {
    lat.is_finite() && lon.is_finite() && (-90.0..=90.0).contains(&lat) && (-180.0..=180.0).contains(&lon)
}
#[tauri::command]
pub async fn weather_lookup(query:String) -> Result<Vec<Place>,String> {
    let query=query.trim();
    if !(2..=80).contains(&query.chars().count()) { return Err("Enter 2–80 characters.".into()); }
    let data=client().get("https://geocoding-api.open-meteo.com/v1/search")
        .query(&[("name",query),("count","6"),("language","en"),("format","json")])
        .send().await.map_err(|_|"City search is unavailable.".to_string())?
        .error_for_status().map_err(|_|"City search is unavailable.".to_string())?
        .json::<Places>().await.map_err(|_|"Invalid city response.".to_string())?;
    Ok(data.results.into_iter().filter(|p|valid_coordinates(p.latitude,p.longitude)).collect())
}
#[tauri::command]
pub async fn weather_current(latitude:f64,longitude:f64) -> Result<Conditions,String> {
    if !valid_coordinates(latitude,longitude) { return Err("Invalid location.".into()); }
    let data=client().get("https://api.open-meteo.com/v1/forecast")
        .query(&[("latitude",latitude.to_string()),("longitude",longitude.to_string()),
            ("current","temperature_2m,weather_code,is_day".into()),("forecast_days","1".into())])
        .send().await.map_err(|_|"Weather is unavailable.".to_string())?
        .error_for_status().map_err(|_|"Weather is unavailable.".to_string())?
        .json::<Forecast>().await.map_err(|_|"Invalid weather response.".to_string())?;
    Ok(data.current)
}
#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn validates_coordinates() {
        assert!(valid_coordinates(33.3,44.4));
        assert!(!valid_coordinates(f64::NAN,0.0));
        assert!(!valid_coordinates(91.0,0.0));
        assert!(!valid_coordinates(0.0,181.0));
    }
}
