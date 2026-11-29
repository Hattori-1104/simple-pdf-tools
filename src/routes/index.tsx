import { move } from "@dnd-kit/helpers"
import { DragDropProvider } from "@dnd-kit/react"
import { useSortable } from "@dnd-kit/react/sortable"
import { EllipsisIcon, MenuIcon, PlusIcon } from "lucide-react"
import { useId, useState, type Dispatch, type SetStateAction } from "react"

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

	return validatedFiles.length > 0 ? (
		<SortPage
			files={validatedFiles}
			setFiles={setValidatedFiles}
			handleUpload={handleUploadAdditional}
		/>
	) : (
		<BlankPage handleUpload={handleUpload} />
	)
}

function BlankPage({ handleUpload }: { handleUpload: (files: File[]) => void }) {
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

function SortPage({
	files,
	setFiles,
	handleUpload,
}: {
	files: ValidatedFile[]
	setFiles: Dispatch<SetStateAction<ValidatedFile[]>>
	handleUpload: (files: File[]) => void
}) {
	const additionalUploadInputId = useId()

	return (
		<div className="flex h-dvh flex-col">
			<div className="grow overflow-y-auto">
				<div className="sticky top-0 z-10 flex shrink-0 items-center gap-2 p-4">
					<div className="flex size-12 items-center justify-center rounded-full border border-neutral-200 bg-white/65 shadow backdrop-blur">
						<MenuIcon className="size-4" />
					</div>
					<div className="flex h-12 items-center rounded-full border border-neutral-200 bg-white/65 px-4 shadow backdrop-blur">
						<div>{files.length}枚の画像</div>
					</div>
					<div className="grow" />
					<div className="flex size-12 items-center justify-center rounded-full border border-neutral-200 bg-white/65 shadow backdrop-blur">
						<EllipsisIcon className="size-4" />
					</div>
				</div>
				<div className="grow px-2 pb-2">
					<DragDropProvider
						onDragEnd={(event) => {
							setFiles((prev) => move(prev, event))
						}}
					>
						<div className="grid grid-cols-2 gap-x-2 gap-y-4">
							{files.map((file, index) => (
								<DraggableImage file={file} index={index} key={file.id} />
							))}
							<label
								className="relative flex aspect-square flex-col items-center justify-center overflow-hidden rounded-2xl border border-dashed border-neutral-300 text-neutral-500 transition-[scale] active:scale-95"
								htmlFor={additionalUploadInputId}
							>
								<PlusIcon />
								<div className="relative top-2 h-0">画像を追加</div>
								<input
									className="hidden"
									type="file"
									accept="image/*"
									multiple
									id={additionalUploadInputId}
									onChange={(e) => handleUpload(Array.from(e.target.files || []))}
								/>
							</label>
						</div>
					</DragDropProvider>
				</div>
			</div>
			<div className="h-16 shrink-0 shadow-2xl">navbar</div>
		</div>
	)
}

function DraggableImage({ file, index }: { file: ValidatedFile; index: number }) {
	const { ref, isDragging } = useSortable({ id: file.id, index })
	return (
		<div ref={ref}>
			<div
				className={cn(
					"flex flex-col rounded-2xl overflow-hidden shadow-md transition-[opacity,scale]",
					isDragging ? "opacity-75 scale-105 shadow-xl" : "active:scale-95",
				)}
			>
				<div className="relative aspect-square bg-white">
					<img
						className="absolute h-full w-full object-cover"
						src={file.thumbnailObjectURL}
						alt={file.file.name}
					/>
					<div className="absolute top-0 left-0 flex size-8 items-center justify-center rounded-br-2xl bg-white/50 backdrop-blur-xs">
						{index}
					</div>
				</div>
			</div>
		</div>
	)
}
