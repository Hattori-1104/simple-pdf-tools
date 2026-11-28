export type Success<T> = {
	success: true
	value: T
	error?: undefined
}

export type Fail<E> = {
	success: false
	value?: undefined
	error: E
}

export type Result<T, E> = Success<T> | Fail<E>

export const success = <T>(value: T): Success<T> => ({ success: true, value })
export const fail = <E>(error: E): Fail<E> => ({ success: false, error })
