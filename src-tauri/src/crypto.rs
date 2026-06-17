use aes_gcm::{
    aead::{Aead, KeyInit},
    Aes256Gcm, Nonce,
};
use argon2::Argon2;
use base64::{engine::general_purpose::STANDARD as BASE64, Engine};

const SALT_LEN: usize = 16;
const NONCE_LEN: usize = 12;

/// Errors that can occur during cryptographic operations.
#[derive(Debug)]
pub enum CryptoError {
    Argon2Error(argon2::Error),
    AeadError,
    Base64Error,
    InvalidFormat(&'static str),
}

impl std::fmt::Display for CryptoError {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        match self {
            CryptoError::Argon2Error(e) => write!(f, "Key derivation failed: {e}"),
            CryptoError::AeadError => write!(f, "Decryption failed — wrong master password or corrupted data"),
            CryptoError::Base64Error => write!(f, "Base64 encoding/decoding error"),
            CryptoError::InvalidFormat(msg) => write!(f, "Invalid vault format: {msg}"),
        }
    }
}

impl From<argon2::Error> for CryptoError {
    fn from(e: argon2::Error) -> Self {
        CryptoError::Argon2Error(e)
    }
}

impl From<aes_gcm::Error> for CryptoError {
    fn from(_: aes_gcm::Error) -> Self {
        CryptoError::AeadError
    }
}

/// Derive an AES-256 key from a master password using Argon2id.
fn derive_key(password: &str, salt: &[u8]) -> Result<[u8; 32], CryptoError> {
    let mut key = [0u8; 32];
    Argon2::default().hash_password_into(password.as_bytes(), salt, &mut key)?;
    Ok(key)
}

/// Encrypt plaintext with a master password.
/// Returns (salt, nonce, ciphertext_with_tag) all as base64 strings.
pub fn encrypt(password: &str, plaintext: &[u8]) -> Result<(String, String, String), CryptoError> {
    let salt = {
        let mut s = vec![0u8; SALT_LEN];
        use rand::RngCore;
        rand::thread_rng().fill_bytes(&mut s);
        s
    };

    let key = derive_key(password, &salt)?;

    let nonce = {
        let mut n = vec![0u8; NONCE_LEN];
        use rand::RngCore;
        rand::thread_rng().fill_bytes(&mut n);
        n
    };

    let cipher = Aes256Gcm::new_from_slice(&key)
        .map_err(|_| CryptoError::AeadError)?;
    let ciphertext = cipher
        .encrypt(Nonce::from_slice(&nonce), plaintext)
        .map_err(|_| CryptoError::AeadError)?;

    Ok((
        BASE64.encode(&salt),
        BASE64.encode(&nonce),
        BASE64.encode(&ciphertext),
    ))
}

/// Decrypt ciphertext using a master password.
/// Returns the original plaintext bytes.
pub fn decrypt(password: &str, salt_b64: &str, nonce_b64: &str, ciphertext_b64: &str) -> Result<Vec<u8>, CryptoError> {
    let salt = BASE64.decode(salt_b64).map_err(|_| CryptoError::Base64Error)?;
    let nonce = BASE64.decode(nonce_b64).map_err(|_| CryptoError::Base64Error)?;
    let ciphertext = BASE64
        .decode(ciphertext_b64)
        .map_err(|_| CryptoError::Base64Error)?;

    if salt.len() != SALT_LEN {
        return Err(CryptoError::InvalidFormat("salt length"));
    }
    if nonce.len() != NONCE_LEN {
        return Err(CryptoError::InvalidFormat("nonce length"));
    }

    let key = derive_key(password, &salt)?;
    let cipher = Aes256Gcm::new_from_slice(&key)
        .map_err(|_| CryptoError::AeadError)?;
    let plaintext = cipher
        .decrypt(Nonce::from_slice(&nonce), ciphertext.as_ref())
        .map_err(|_| CryptoError::AeadError)?;

    Ok(plaintext)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_encrypt_decrypt_roundtrip() {
        let password = "My$trongMast3rP@ss!";
        let plaintext = b"Hello, this is my secret data!";

        let (salt, nonce, ciphertext) = encrypt(password, plaintext).unwrap();
        let decrypted = decrypt(password, &salt, &nonce, &ciphertext).unwrap();

        assert_eq!(decrypted, plaintext);
    }

    #[test]
    fn test_wrong_password_fails() {
        let password = "correct-password";
        let wrong = "wrong-password";
        let plaintext = b"secret data";

        let (salt, nonce, ciphertext) = encrypt(password, plaintext).unwrap();
        let result = decrypt(wrong, &salt, &nonce, &ciphertext);

        assert!(result.is_err());
    }
}
