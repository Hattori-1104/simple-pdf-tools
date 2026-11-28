use heic_rs::PixelLayout::Rgb8;
use heic_rs::{DecodeOptions, decode};
use jpeg_encoder::{ColorType, Encoder};
use wasm_bindgen::JsError;
use wasm_bindgen::prelude::*;

#[wasm_bindgen]
pub fn convert_heic_to_jpeg(input: &[u8], quality: u8) -> Result<Vec<u8>, JsError> {
    if !(1..=100).contains(&quality) {
        return Err(JsError::new("Invalid JPEG quality"));
    }

    let options = DecodeOptions::default()
        .with_layout(Rgb8)
        .with_transforms(true)
        .with_max_pixels(Some(50_000_000));

    let image = decode(input, &options).map_err(|e| JsError::new(&e.to_string()))?;

    let width = u16::try_from(image.width).map_err(|_| JsError::new("Image width is too large"))?;

    let height =
        u16::try_from(image.height).map_err(|_| JsError::new("Image height is too large"))?;

    let mut output = Vec::new();

    Encoder::new(&mut output, quality)
        .encode(&image.data, width, height, ColorType::Rgb)
        .map_err(|e| JsError::new(&e.to_string()))?;

    Ok(output)
}
