import { useEffect, useState } from "react"
import { array, parse, string } from "valibot"

type KEYS = "text_insertion:is_last_used" | "text_insertion:texts"

export function useTextPersistence() {
	const [isLastUsed, setIsLastUsed] = useState(() => {
		const raw = localStorage.getItem("text_insertion:is_last_used" satisfies KEYS)
		if (raw === "true") {
			return true
		} else if (raw === "false") {
			return false
		} else {
			localStorage.setItem("text_insertion:is_last_used" satisfies KEYS, JSON.stringify(false))
			return false
		}
	})

	useEffect(() => {
		localStorage.setItem("text_insertion:is_last_used" satisfies KEYS, JSON.stringify(isLastUsed))
	}, [isLastUsed])

	const [texts, setTexts] = useState(() => {
		try {
			const raw = localStorage.getItem("text_insertion:texts" satisfies KEYS)
			const parsed = parse(array(string()), JSON.parse(raw as string))
			return parsed
		} catch {
			localStorage.setItem("text_insertion:texts" satisfies KEYS, JSON.stringify([]))
			return []
		}
	})

	useEffect(() => {
		localStorage.setItem("text_insertion:texts" satisfies KEYS, JSON.stringify(texts))
	}, [texts])

	return { isLastUsed, setIsLastUsed, texts, setTexts }
}
