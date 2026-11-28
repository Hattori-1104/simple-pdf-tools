import { useState } from "react"

import { checkFileImageType, convertHEICtoJPG, type ValidatedFile } from "#lib/image/index.ts"
import { generateId } from "#lib/utils/id.ts"

/** `input`要素から受け取った`File[]`の内容を検証し、Rust上で処理できるフォーマットに変換、必要な情報を付加 */
async function validateFiles(files: File[]): Promise<ValidatedFile[]> {
	const validatedFiles = await Promise.all(
		files.map(async (file): Promise<ValidatedFile | null> => {
			const { value: _type, success } = await checkFileImageType(file)
			if (!success) return null
			let type = _type

			if (type === "HEIC") {
				file = await convertHEICtoJPG(file)
				type = "JPEG"
			}

			return {
				id: generateId(),
				file,
				objectURL: URL.createObjectURL(file),
				type,
			}
		}),
	).then((values) => values.filter((value) => value != null))

	return validatedFiles
}

export default function App() {
	const [validatedFiles, setValidatedFiles] = useState<ValidatedFile[]>([])

	const handleUpload = async (files: File[]) => {
		setValidatedFiles(await validateFiles(files))
	}

	return (
		<div>
			<input
				className="border"
				type="file"
				accept="image/*"
				multiple
				onChange={(e) => handleUpload(Array.from(e.target.files || []))}
			/>
			<div className="grid grid-cols-2">
				{validatedFiles.map((file) => (
					<div key={file.id}>
						<div>{file.type}</div>
						<img src={file.objectURL} alt={file.file.name} />
					</div>
				))}
			</div>
		</div>
	)
}
