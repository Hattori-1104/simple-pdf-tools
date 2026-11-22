use wasm_bindgen::prelude::*;

#[wasm_bindgen]
pub fn count_words(input: &str) -> usize {
    input.split_whitespace().count()
}

#[wasm_bindgen]
pub fn reverse_text(input: &str) -> String {
    input.chars().rev().collect()
}

const PNG_SIGNATURE: &[u8] = b"\x89PNG\r\n\x1a\n";
const JPEG_SIGNATURE: &[u8] = b"\xff\xd8\xff";
const RIFF_SIGNATURE: &[u8] = b"RIFF";
const WEBP_SIGNATURE: &[u8] = b"WEBP";

fn is_png(input: &[u8]) -> bool {
    input.starts_with(PNG_SIGNATURE)
}

fn is_jpeg(input: &[u8]) -> bool {
    input.starts_with(JPEG_SIGNATURE)
}

fn is_webp(input: &[u8]) -> bool {
    input.starts_with(RIFF_SIGNATURE) && input[8..].starts_with(WEBP_SIGNATURE)
}

#[wasm_bindgen]
pub enum ImageType {
    PNG = "PNG",
    JPEG = "JPEG",
    WEBP = "WEBP",
    Unknown = "Unknown",
}

// PNG JPEG WebP HEIF HEIF
#[wasm_bindgen]
pub fn get_image_type(input: &[u8]) -> ImageType {
    if is_png(input) {
        ImageType::PNG
    } else if is_jpeg(input) {
        ImageType::JPEG
    } else if is_webp(input) {
        ImageType::WEBP
    } else {
        ImageType::Unknown
    }
}
