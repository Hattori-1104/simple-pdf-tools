import { useState } from "react"

import { count_words, get_image_type, reverse_text } from "../wasm-pkg/wasm"

export default function HomePage() {
	const [reversed, setReversed] = useState("")
	const [count, setCount] = useState(0)
	const handleChange = (value: string) => {
		setReversed(reverse_text(value))
		setCount(count_words(value))
	}

	const handleUpload = (files: File[]) => {
		console.log(files)
		setFiles(files)
		files.map((file) => {
			file
				.arrayBuffer()
				.then((buf) => get_image_type(new Uint8Array(buf)))
				.then((t) => console.log(t))
				.catch(console.error)
		})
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
					<div key={file.name}>{file.name}</div>
				))}
			</div>
		</div>
	)
}
