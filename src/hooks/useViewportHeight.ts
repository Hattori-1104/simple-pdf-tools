import { useEffect } from "react"

export function useViewportHeight() {
	useEffect(() => {
		const viewport = window.visualViewport

		if (!viewport) return

		const update = () => {
			if (viewport.scale !== 1) return

			document.documentElement.style.setProperty("--viewport-height", `${viewport.height}px`)
		}

		update()

		viewport.addEventListener("resize", update)

		return () => {
			viewport.removeEventListener("resize", update)
			document.documentElement.style.removeProperty("--viewport-height")
		}
	}, [])
}
