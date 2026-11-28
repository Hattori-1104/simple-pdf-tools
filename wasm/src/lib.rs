use wasm_bindgen::prelude::*;

#[wasm_bindgen]
pub fn count_words(input: &str) -> usize {
    input.split_whitespace().count()
}

#[wasm_bindgen]
pub fn reverse_text(input: &str) -> String {
    input.chars().rev().collect()
}

const PNG_SIGNATURE: &[u8; 8] = b"\x89PNG\r\n\x1a\n";
fn is_png(input: &[u8]) -> bool {
    input.starts_with(PNG_SIGNATURE)
}

const JPEG_SIGNATURE: &[u8] = b"\xff\xd8\xff";
fn is_jpeg(input: &[u8]) -> bool {
    input.starts_with(JPEG_SIGNATURE)
}

fn is_webp(input: &[u8]) -> bool {
    input.starts_with(b"RIFF") && input[8..].starts_with(b"WEBP")
}

fn is_heic(input: &[u8]) -> bool {
    if input.len() < 16 || &input[4..8] != b"ftyp" {
        return false;
    }

    let size = u32::from_be_bytes([input[0], input[1], input[2], input[3]]) as usize;

    if size < 16 {
        return false;
    }

    let is_heic_brand = |brand: &[u8]| brand == b"heic" || brand == b"heix";

    let major_brand = &input[8..12];
    if is_heic_brand(major_brand) {
        return true;
    }

    let end = size.min(input.len());
    input[16..end].chunks_exact(4).any(is_heic_brand)
}

#[wasm_bindgen]
pub enum ImageType {
    PNG = "PNG",
    JPEG = "JPEG",
    WEBP = "WEBP",
    HEIC = "HEIC",
    Unknown = "Unknown",
}

// PNG JPEG WebP HEIF HEIC
#[wasm_bindgen]
pub fn get_image_type(image_header: &[u8]) -> ImageType {
    if is_png(image_header) {
        ImageType::PNG
    } else if is_jpeg(image_header) {
        ImageType::JPEG
    } else if is_webp(image_header) {
        ImageType::WEBP
    } else if is_heic(image_header) {
        ImageType::HEIC
    } else {
        ImageType::Unknown
    }
}
