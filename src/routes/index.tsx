import { Button, Input } from "@base-ui/react"
import { move } from "@dnd-kit/helpers"
import { DragDropProvider } from "@dnd-kit/react"
import { useSortable } from "@dnd-kit/react/sortable"
import { EllipsisIcon, MenuIcon, PlusIcon, RotateCcwClockIcon } from "lucide-react"
import { useId, useMemo, useRef, useState, type Dispatch, type SetStateAction } from "react"

import {
	checkFileImageType,
	convertHEICtoJPG,
	createThumbnail,
	type ValidatedFile,
} from "#lib/image/index.ts"
import { cn } from "#lib/utils/cn.ts"
import { formatDate } from "#lib/utils/format-date.ts"
import { generateId } from "#lib/utils/id.ts"

import { useTextPersistence } from "../hooks/useTextPersistence"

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
	const [now] = useState<Date | null>(() => new Date())
	const additionalUploadInputId = useId()
	const [isTextFocused, setIsTextFocused] = useState(false)
	const { isLastUsed, texts } = useTextPersistence()
	const [text, setText] = useState(isLastUsed ? texts[0] : "")
	const textInputId = useId()
	const textInputRef = useRef<HTMLInputElement>(null)
	const [filePrefix, setFilePrefix] = useState("")
	const fileName = useMemo(
		() => `${filePrefix}${filePrefix && "_"}${now ? formatDate(now) : "xxxxxxxx"}.pdf`,
		[filePrefix, now],
	)

	return (
		<div className="flex h-(--viewport-height,100dvh) flex-col">
			<div className="flex-1 overflow-y-auto">
				<div className="sticky top-0 z-10 flex shrink-0 items-center gap-2 p-4">
					<Button className="flex size-12 items-center justify-center rounded-full border border-neutral-200 bg-white/65 shadow backdrop-blur">
						<MenuIcon className="size-4" />
					</Button>
					<div className="flex h-12 items-center rounded-full border border-neutral-200 bg-white/65 px-4 shadow backdrop-blur">
						<div>{files.length}枚の画像</div>
					</div>
					<div className="grow" />
					<Button className="flex size-12 items-center justify-center rounded-full border border-neutral-200 bg-white/65 shadow backdrop-blur">
						<EllipsisIcon className="size-4" />
					</Button>
				</div>
				<div className="mb-4 px-2">
					<div className="flex flex-col gap-1 rounded-3xl bg-neutral-100 p-2">
						<label className="px-2 text-sm" htmlFor={textInputId}>
							1ページ目に挿入するテキスト
						</label>
						<div className="flex flex-col gap-2">
							<Input
								type="text"
								className="h-10 overflow-hidden rounded-full border border-neutral-200 px-2 text-sm"
								onFocus={() => {
									setIsTextFocused(true)
								}}
								onBlur={() => {
									setIsTextFocused(false)
								}}
								value={text}
								onChange={(e) => setText(e.target.value)}
								id={textInputId}
								placeholder="挿入しない"
								ref={textInputRef}
							/>
							{isTextFocused && texts.length > 0 && (
								<div className="flex flex-col px-2">
									{texts.map((t) => (
										<Button
											key={t}
											className="flex h-8 items-center gap-2"
											onClick={() => {
												setText(t)
												setIsTextFocused(false)
												textInputRef.current?.blur()
											}}
											onMouseDown={(e) => e.preventDefault()}
										>
											<RotateCcwClockIcon className="size-4" />
											<div className="text-sm">{t}</div>
										</Button>
									))}
								</div>
							)}
						</div>
					</div>
				</div>
				<div className="grow px-2 pb-2">
					<div className="grid grid-cols-2 gap-x-2 gap-y-4">
						<DragDropProvider
							onDragEnd={(event) => {
								setFiles((prev) => move(prev, event))
							}}
						>
							{files.map((file, index) => (
								<DraggableImage file={file} index={index} key={file.id} />
							))}
						</DragDropProvider>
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
				</div>
			</div>
			<div className="flex shrink-0 flex-col gap-4 bg-white p-4 shadow-2xl">
				<div className="flex flex-col gap-2">
					<Input
						className="h-10 overflow-hidden rounded-full border border-neutral-200 px-2 text-sm"
						type="text"
						value={filePrefix}
						onChange={(e) => setFilePrefix(e.target.value)}
						placeholder="ファイル名のプレフィックス（任意）"
						enterKeyHint="done"
						onKeyDown={(e) => {
							if (e.key === "Enter" && !e.nativeEvent.isComposing) {
								e.preventDefault()
								e.currentTarget.blur()
							}
						}}
					/>
					<div className="px-2 text-sm text-neutral-500">{fileName}</div>
				</div>
				<Button className="h-10 overflow-hidden rounded-full bg-black text-white">PDFを作成</Button>
			</div>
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
				onClick={() => console.log("画像全体")}
			>
				<div className="relative aspect-square bg-white">
					<img
						className="absolute z-0 h-full w-full object-cover"
						src={file.thumbnailObjectURL}
						alt={file.file.name}
					/>
					<div className="absolute right-0 bottom-0 z-10 flex size-8 items-center justify-center rounded-tl-2xl bg-white/65 backdrop-blur-xs">
						{index}
					</div>
				</div>
			</div>
		</div>
	)
}
