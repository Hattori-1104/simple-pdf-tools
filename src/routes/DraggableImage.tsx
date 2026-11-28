import { useDraggable } from "@dnd-kit/react"

import type { ValidatedFile } from "#lib/image/index.ts"

export function DraggableImage({ file }: { file: ValidatedFile }) {
	const { ref } = useDraggable({ id: file.id })
	return (
		<button className="flex flex-col rounded-2xl shadow" ref={ref}>
			<div className="h-8 rounded-t-2xl bg-neutral-50"></div>
			<img className="aspect-210/297 object-contain" src={file.objectURL} alt={file.file.name} />
			<div className="h-8 rounded-b-2xl bg-neutral-50"></div>
		</button>
	)
}
