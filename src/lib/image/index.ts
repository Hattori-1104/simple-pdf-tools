import { InvalidImageTypeError } from "#lib/errors.ts"
import { fail, success, type Result } from "#lib/utils/result.ts"
import * as wasm from "#wasm"

/** {@linkcode checkFileImageType}で検証済みのFileを保持する */
export type ValidatedFile = {
	readonly id: string
	readonly file: File
	readonly objectURL: string
	readonly thumbnailObjectURL: string
	readonly type: ValidatedImageType
}

export type ValidatedImageType = Exclude<wasm.ImageType, "HEIC">

/** `input`タグから直接受け取った`File`オブジェクトが有効な画像形式であるかを検証する */
export async function checkFileImageType(
	file: File,
): Promise<Result<wasm.ImageType, InvalidImageTypeError>> {
	const header = new Uint8Array(await file.slice(0, 32).arrayBuffer())

	const type = wasm.get_image_type(header)

	if (type === "Unknown") return fail(InvalidImageTypeError)

	return success(type)
}

/** `File`オブジェクトのまま、HEICをJPEGに変換する */
export async function convertHEICtoJPG(file: File, quality = 95): Promise<File> {
	const bytes = new Uint8Array(await file.arrayBuffer())

	const jpeg = wasm.convert_heic_to_jpeg(bytes, quality)

	const data =
		jpeg.buffer instanceof ArrayBuffer
			? new Uint8Array(jpeg.buffer, jpeg.byteOffset, jpeg.byteLength)
			: new Uint8Array(jpeg)

	return new File([data], file.name, {
		type: "image/jpeg",
		lastModified: file.lastModified,
	})
}

export async function createThumbnail(file: Blob, maxSize = 400): Promise<Blob> {
	const bitmap = await createImageBitmap(file)

	try {
		const scale = Math.min(maxSize / bitmap.width, maxSize / bitmap.height, 1)

		const width = Math.max(1, Math.round(bitmap.width * scale))
		const height = Math.max(1, Math.round(bitmap.height * scale))

		const canvas = new OffscreenCanvas(width, height)
		const ctx = canvas.getContext("2d")!

		ctx.imageSmoothingQuality = "high"
		ctx.drawImage(bitmap, 0, 0, width, height)

		return await canvas.convertToBlob({
			type: "image/webp",
			quality: 0.8,
		})
	} finally {
		bitmap.close()
	}
}
