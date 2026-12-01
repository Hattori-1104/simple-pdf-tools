import { Button, Input, Menu } from "@base-ui/react"
import { move } from "@dnd-kit/helpers"
import { DragDropProvider } from "@dnd-kit/react"
import { useSortable } from "@dnd-kit/react/sortable"
import {
	EllipsisIcon,
	LoaderCircleIcon,
	MenuIcon,
	PlusIcon,
	RotateCcwClockIcon,
	XIcon,
} from "lucide-react"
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
	const [loadingFileCount, setLoadingFileCount] = useState(0)

	const handleUpload = async (files: File[]) => {
		setLoadingFileCount((prev) => prev + files.length)
		try {
			setValidatedFiles(await validateFiles(files))
		} finally {
			setLoadingFileCount((prev) => prev - files.length)
		}
	}

	const handleUploadAdditional = async (files: File[]) => {
		setLoadingFileCount((prev) => prev + files.length)
		try {
			const additional = await validateFiles(files)
			setValidatedFiles((prev) => [...prev, ...additional])
		} finally {
			setLoadingFileCount((prev) => prev - files.length)
		}
	}

	return validatedFiles.length + loadingFileCount > 0 ? (
		<SortPage
			files={validatedFiles}
			setFiles={setValidatedFiles}
			handleUpload={handleUploadAdditional}
			loadingFileCount={loadingFileCount}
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
	loadingFileCount,
}: {
	files: ValidatedFile[]
	setFiles: Dispatch<SetStateAction<ValidatedFile[]>>
	handleUpload: (files: File[]) => void
	loadingFileCount: number
}) {
	const [now] = useState<Date>(() => new Date())
	const additionalUploadInputId = useId()
	const [isTextFocused, setIsTextFocused] = useState(false)
	const { isLastUsed, texts } = useTextPersistence()
	const [text, setText] = useState(isLastUsed ? texts[0] : "")
	const textInputId = useId()
	const textInputRef = useRef<HTMLInputElement>(null)
	const fileNameInputId = useId()

	const [filePrefix, setFilePrefix] = useState("")
	const fileNameDatePart = useMemo(() => formatDate(now), [now])
	// const fileName = useMemo(
	// 	() => `${filePrefix}${filePrefix && "_"}${fileNameDatePart}.pdf`,
	// 	[filePrefix, fileNameDatePart],
	// )

	return (
		<>
			<input
				className="hidden"
				type="file"
				accept="image/*"
				multiple
				id={additionalUploadInputId}
				onChange={(e) => handleUpload(Array.from(e.target.files || []))}
			/>

			<div className="flex h-(--viewport-height,100dvh) flex-col">
				<div className="flex flex-1 flex-col gap-4 overflow-y-auto p-4">
					{/* 上部アクションボタン */}
					<div className="sticky top-0 z-10 flex shrink-0 items-center gap-2">
						<Menu.Root>
							<Menu.Trigger
								render={
									<Button className="flex size-12 items-center justify-center rounded-full border border-neutral-200 bg-white shadow-sm">
										<MenuIcon className="size-4" />
									</Button>
								}
							/>
							<Menu.Portal>
								<Menu.Positioner>
									<Menu.Popup className="bg-red-300">aaa</Menu.Popup>
								</Menu.Positioner>
							</Menu.Portal>
						</Menu.Root>

						<div className="flex h-12 items-center px-4">
							<div>{files.length}枚の画像</div>
						</div>
						<div className="grow" />

						<Menu.Root>
							<Menu.Trigger
								render={
									<Button className="flex size-12 items-center justify-center rounded-full border border-neutral-200 bg-white shadow-sm">
										<EllipsisIcon className="size-4" />
									</Button>
								}
							/>
							<Menu.Portal>
								<Menu.Positioner side="bottom" align="end" sideOffset={8}>
									<Menu.Popup>
										<div className="flex min-w-32 flex-col gap-1 rounded-2xl border border-neutral-200 bg-white p-1 shadow-sm">
											<Menu.Item
												render={
													<label
														className="flex h-10 items-center justify-between gap-3 rounded-xl px-3 transition-colors active:bg-neutral-100"
														htmlFor={additionalUploadInputId}
													>
														<PlusIcon className="size-4" />
														画像を追加
													</label>
												}
											/>

											<Menu.Item
												className="flex h-10 items-center justify-between gap-3 rounded-xl px-3 text-red-500 transition-colors active:bg-red-50"
												onClick={() => {
													files.map((file) => {
														URL.revokeObjectURL(file.objectURL)
														URL.revokeObjectURL(file.thumbnailObjectURL)
													})
													setFiles([])
												}}
											>
												<XIcon className="size-4" />
												すべて削除
											</Menu.Item>
										</div>
									</Menu.Popup>
								</Menu.Positioner>
							</Menu.Portal>
						</Menu.Root>
					</div>
					{/* テキスト挿入 */}
					<div>
						<div className="flex flex-col gap-1">
							<label className="flex justify-between px-3 text-sm" htmlFor={textInputId}>
								<span>1ページ目のテキスト</span>
								<span className="text-neutral-500">任意</span>
							</label>
							<div className="flex flex-col gap-2">
								<Input
									type="text"
									className="h-12 overflow-hidden rounded-2xl bg-neutral-100 px-3 text-sm"
									onFocus={() => {
										setIsTextFocused(true)
									}}
									onBlur={() => {
										setIsTextFocused(false)
									}}
									value={text}
									onChange={(e) => setText(e.target.value)}
									id={textInputId}
									placeholder="テキストを入力"
									ref={textInputRef}
									enterKeyHint="done"
									onKeyDown={(e) => {
										if (e.key === "Enter" && !e.nativeEvent.isComposing) {
											e.preventDefault()
											e.currentTarget.blur()
										}
									}}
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
					{/* 画像ソートエリア */}
					<div className="grow">
						<div className="grid grid-cols-3 gap-2">
							<DragDropProvider
								onDragEnd={(event) => {
									setFiles((prev) => move(prev, event))
								}}
							>
								{files.map((file, index) => (
									<DraggableImage file={file} index={index} key={file.id} />
								))}
							</DragDropProvider>
							{Array.from({ length: loadingFileCount }).map((_, i) => (
								<SkeletonImage key={i} />
							))}
							<label
								className="relative flex aspect-210/297 flex-col items-center justify-center overflow-hidden rounded-2xl border border-dashed border-neutral-300 text-neutral-500 transition-[scale] active:scale-95"
								htmlFor={additionalUploadInputId}
							>
								<PlusIcon />
								<div className="relative top-2 h-0">画像を追加</div>
							</label>
						</div>
					</div>
				</div>
				{/* 下部領域 */}
				<div className="flex shrink-0 flex-col gap-4 border-t border-neutral-200 bg-white p-4 shadow-2xl">
					<div className="flex flex-col gap-2">
						<div className="relative w-full">
							<label
								className="absolute top-0 right-0 bottom-0 z-10 flex items-center px-4 text-sm text-neutral-500 select-none"
								htmlFor={fileNameInputId}
							>
								{`${filePrefix && "_"}${fileNameDatePart}.pdf`}
							</label>
							<Input
								className="h-12 w-full overflow-hidden rounded-2xl bg-neutral-100 px-3 text-sm"
								type="text"
								id={fileNameInputId}
								value={filePrefix}
								onChange={(e) => setFilePrefix(e.target.value)}
								placeholder="名前を追加"
								enterKeyHint="done"
								onKeyDown={(e) => {
									if (e.key === "Enter" && !e.nativeEvent.isComposing) {
										e.preventDefault()
										e.currentTarget.blur()
									}
								}}
							/>
						</div>
					</div>
					<Button className="flex h-14 items-center justify-center gap-1 overflow-hidden rounded-full bg-black font-bold text-white">
						{/* <FileTextIcon className="size-4" /> */}
						PDFを作成
					</Button>
				</div>
			</div>
		</>
	)
}

function DraggableImage({ file, index }: { file: ValidatedFile; index: number }) {
	const { ref, isDragging } = useSortable({ id: file.id, index })
	return (
		<div ref={ref}>
			<div
				className={cn(
					"flex flex-col rounded-2xl overflow-hidden shadow-sm transition-[opacity,scale] border border-neutral-200 bg-white",
					isDragging ? "opacity-75 scale-105 shadow-md" : "active:scale-95",
				)}
				onClick={() => console.log("画像全体")}
			>
				<div className="relative aspect-210/297">
					<img
						className="absolute z-0 h-full w-full object-contain p-1"
						src={file.thumbnailObjectURL}
						alt={file.file.name}
					/>
					<div className="absolute top-1 left-1 z-10 flex size-6 items-center justify-center rounded-xl bg-white/85 text-xs text-neutral-700 backdrop-blur-sm">
						{index + 1}
					</div>
				</div>
			</div>
		</div>
	)
}

function SkeletonImage() {
	return (
		<div className="flex aspect-210/297 items-center justify-center overflow-hidden rounded-2xl bg-neutral-100 shadow-sm">
			<LoaderCircleIcon className="animate-spin text-neutral-500" />
		</div>
	)
}
