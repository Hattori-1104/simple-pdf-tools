import { useState } from "react"

import { checkFileImageType } from "#lib/image/index.ts"
import { count_words, reverse_text } from "#wasm"

export default function App() {
	const [reversed, setReversed] = useState("")
	const [count, setCount] = useState(0)
	const handleChange = (value: string) => {
		setReversed(reverse_text(value))
		setCount(count_words(value))
	}

	const handleUpload = async (files: File[]) => {
		console.log(files)
		setFiles(files)
		for (const file of files) {
			console.log(JSON.stringify(await checkFileImageType(file)))
		}
	}

	const [files, setFiles] = useState<File[]>([])
	return (
		<div>
			<input className="border" type="text" onChange={(e) => handleChange(e.target.value)} />
			<div>Reversed: {reversed}</div>
			<div>Count: {count}</div>
			<input
				className="border"
				type="file"
				accept="image/*"
				multiple
				onChange={(e) => handleUpload(Array.from(e.target.files || []))}
			/>
			<div>
				{files.map((file) => (
					<div key={file.name}>
						<div>{file.name}</div>
						<div>{}</div>
					</div>
				))}
			</div>
		</div>
	)
}
