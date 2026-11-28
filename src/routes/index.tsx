import { move } from "@dnd-kit/helpers"
import { DragDropProvider } from "@dnd-kit/react"
import { useSortable } from "@dnd-kit/react/sortable"
import { useState } from "react"

import {
	checkFileImageType,
	convertHEICtoJPG,
	createThumbnail,
	type ValidatedFile,
} from "#lib/image/index.ts"
import { cn } from "#lib/utils/cn.ts"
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

			const thumbnail = await createThumbnail(file)

			return {
				id: generateId(),
				file,
				objectURL: URL.createObjectURL(file),
				thumbnailObjectURL: URL.createObjectURL(thumbnail),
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

	const handleUploadAdditional = async (files: File[]) => {
		const additional = await validateFiles(files)
		setValidatedFiles((prev) => [...prev, ...additional])
	}
	if (validatedFiles.length === 0) {
		return (
			<div className="flex h-dvh flex-col items-center justify-center">
				<input
					className="size-64 border"
					type="file"
					accept="image/*"
					multiple
					onChange={(e) => handleUpload(Array.from(e.target.files || []))}
				/>
			</div>
		)
	}

	return (
		<div className="flex h-dvh flex-col gap-4">
			<div className="grow overflow-y-auto">
				<div className="sticky top-0 z-10 flex shrink-0 gap-4 bg-transparent p-6">
					<input
						className="h-16 min-w-0 grow rounded-full bg-neutral-100 shadow-sm"
						type="file"
						accept="image/*"
						multiple
						onChange={(e) => handleUploadAdditional(Array.from(e.target.files || []))}
					/>
					<button className="size-16 shrink-0 rounded-full bg-red-100 shadow-sm"></button>
				</div>
				<div className="grow px-2">
					<DragDropProvider
						onDragEnd={(event) => {
							setValidatedFiles((prev) => move(prev, event))
						}}
					>
						<div className="grid grid-cols-2 gap-2">
							{validatedFiles.map((file, index) => (
								<DraggableImage file={file} index={index} key={file.id} />
							))}
						</div>
					</DragDropProvider>
				</div>
			</div>
			<div className="h-16 shrink-0">navbar</div>
		</div>
	)
}

function DraggableImage({ file, index }: { file: ValidatedFile; index: number }) {
	const { ref, isDragging } = useSortable({ id: file.id, index })
	return (
		<div ref={ref}>
			<div
				className={cn(
					"flex flex-col rounded-2xl overflow-hidden shadow-xl transition-[opacity,scale]",
					isDragging ? "opacity-75 scale-105" : "active:scale-95",
				)}
			>
				<div className="relative aspect-square bg-white">
					<img
						className="absolute h-full w-full object-cover"
						src={file.thumbnailObjectURL}
						alt={file.file.name}
					/>
					<div className="absolute top-0 left-0 flex size-8 items-center justify-center rounded-br-2xl bg-black/50 text-white">
						{index}
					</div>
				</div>
			</div>
		</div>
	)
}
