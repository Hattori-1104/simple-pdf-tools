import { useState } from "react"

import { checkFileImageType, convertHEICtoJPG, type ValidatedFile } from "#lib/image/index.ts"
import { generateId } from "#lib/utils/id.ts"

export default function App() {
	const [validatedFiles, setValidatedFiles] = useState<ValidatedFile[]>([])

	const handleUpload = async (files: File[]) => {
		console.log(files)
		const tempValidatedFiles: ValidatedFile[] = []
		for (let file of files) {
			const { value: _type, success } = await checkFileImageType(file)
			if (!success) return
			let type = _type

			if (type === "HEIC") {
				file = await convertHEICtoJPG(file)
				type = "JPEG"
			}

			const validated: ValidatedFile = {
				id: generateId(),
				file,
				type,
				objectURL: URL.createObjectURL(file),
			}

			tempValidatedFiles.push(validated)
		}
		console.log(validatedFiles)
		setValidatedFiles(tempValidatedFiles)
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
