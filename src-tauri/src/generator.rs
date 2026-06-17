use rand::seq::SliceRandom;
use rand::Rng;

use crate::models::PasswordConfig;

/// Character sets for password generation.
const UPPERCASE: &[u8] = b"ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const LOWERCASE: &[u8] = b"abcdefghijklmnopqrstuvwxyz";
const DIGITS: &[u8] = b"0123456789";
const SYMBOLS: &[u8] = b"!@#$%^&*()-_=+[]{}|;:,.<>?/~";

/// Characters that can be confused (e.g., O/0, l/1/I).
const CONFUSABLE: &[u8] = b"0OIl1";

/// Generate a random password based on the given configuration.
pub fn generate_password(config: &PasswordConfig) -> String {
    let mut chars = Vec::new();
    let mut required = Vec::new();

    if config.include_uppercase {
        chars.extend_from_slice(UPPERCASE);
        required.push(*UPPERCASE.choose(&mut rand::thread_rng()).unwrap());
    }
    if config.include_lowercase {
        chars.extend_from_slice(LOWERCASE);
        required.push(*LOWERCASE.choose(&mut rand::thread_rng()).unwrap());
    }
    if config.include_digits {
        chars.extend_from_slice(DIGITS);
        required.push(*DIGITS.choose(&mut rand::thread_rng()).unwrap());
    }
    if config.include_symbols {
        chars.extend_from_slice(SYMBOLS);
        required.push(*SYMBOLS.choose(&mut rand::thread_rng()).unwrap());
    }

    // Filter confusable characters if requested.
    let pool: Vec<u8> = if config.exclude_confusable {
        chars
            .iter()
            .copied()
            .filter(|c| !CONFUSABLE.contains(c))
            .collect()
    } else {
        chars
    };

    if pool.is_empty() {
        return String::new();
    }

    let length = config.length.max(required.len() as u32);
    let mut rng = rand::thread_rng();

    // Fill remaining positions randomly.
    let mut password: Vec<u8> = required;
    while password.len() < length as usize {
        password.push(pool[rng.gen_range(0..pool.len())]);
    }

    // Shuffle to avoid predictable placement of required characters.
    password.shuffle(&mut rng);

    String::from_utf8(password).unwrap_or_default()
}

/// Generate a memorable passphrase (XKCD-style).
pub fn generate_passphrase(word_count: usize, separator: &str, capitalize: bool) -> String {
    // A small embedded word list (you could extend this).
    let words = [
        "correct", "horse", "battery", "staple", "notebook", "sunset",
        "ocean", "forest", "mountain", "river", "cloud", "thunder",
        "bridge", "castle", "dragon", "phoenix", "silver", "golden",
        "crystal", "shadow", "flame", "frost", "storm", "eagle",
        "falcon", "wolf", "tiger", "bear", "koala", "panda",
        "whisper", "blaze", "coral", "ember", "glacier", "horizon",
        "jade", "lunar", "meadow", "nebula", "orbit", "pine",
        "quartz", "raven", "sierra", "tide", "umbra", "violet",
        "willow", "zenith",
    ];

    let mut rng = rand::thread_rng();
    let chosen: Vec<String> = (0..word_count)
        .map(|_| {
            let w = words[rng.gen_range(0..words.len())];
            if capitalize {
                let mut c = w.to_string();
                if let Some(first) = c.get_mut(0..1) {
                    first.make_ascii_uppercase();
                }
                c
            } else {
                w.to_string()
            }
        })
        .collect();

    chosen.join(separator)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_generate_password_length() {
        let config = PasswordConfig {
            length: 30,
            include_uppercase: true,
            include_lowercase: true,
            include_digits: true,
            include_symbols: true,
            exclude_confusable: false,
        };
        let pw = generate_password(&config);
        assert_eq!(pw.len(), 30);
    }

    #[test]
    fn test_generate_password_contains_each_type() {
        let config = PasswordConfig {
            length: 12,
            include_uppercase: true,
            include_lowercase: true,
            include_digits: true,
            include_symbols: true,
            exclude_confusable: false,
        };
        let pw = generate_password(&config);
        assert!(pw.chars().any(|c| c.is_uppercase()));
        assert!(pw.chars().any(|c| c.is_lowercase()));
        assert!(pw.chars().any(|c| c.is_ascii_digit()));
        assert!(pw.chars().any(|c| "!@#$%^&*()-_=+[]{}|;:,.<>?/~".contains(c)));
    }

    #[test]
    fn test_passphrase_word_count() {
        let phrase = generate_passphrase(6, "-", false);
        assert_eq!(phrase.split('-').count(), 6);
    }
}
