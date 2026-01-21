use serde::Deserialize;
use jsonwebtoken::{encode, Header, EncodingKey};
use tauri::command;

#[derive(Deserialize)]
struct JwtRequest {
    payload: serde_json::Value,
    secret: String,
    algorithm: Option<String>,
}

#[command]
fn generate_jwt(req: JwtRequest) -> Result<String, String> {
    let mut header = Header::default();

    if let Some(alg) = req.algorithm {
        header.alg = match alg.as_str() {
            "HS256" => jsonwebtoken::Algorithm::HS256,
            "HS384" => jsonwebtoken::Algorithm::HS384,
            "HS512" => jsonwebtoken::Algorithm::HS512,
            _ => return Err("Unsupported algorithm".into()),
        };
    }

    encode(
        &header,
        &req.payload,
        &EncodingKey::from_secret(req.secret.as_bytes()),
    )
    .map_err(|e| e.to_string())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![generate_jwt])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
