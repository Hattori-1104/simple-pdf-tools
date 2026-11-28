import { InvalidImageTypeError } from "#lib/errors.ts"
import { fail, success, type Result } from "#lib/utils/result.ts"
import * as wasm from "#wasm"

export async function checkFileImageType(
	file: File,
): Promise<Result<wasm.ImageType, InvalidImageTypeError>> {
	const header = new Uint8Array(await file.slice(0, 32).arrayBuffer())

	const type = wasm.get_image_type(header)

	if (type === "Unknown") return fail(InvalidImageTypeError)

	return success(type)
}
