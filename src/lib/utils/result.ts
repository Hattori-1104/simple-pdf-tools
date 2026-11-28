export type Success<T, E extends never> = {
	success: true
	value: T
	error?: E
}

export type Fail<T extends never, E> = {
	success: false
	value?: T
	error: E
}

export type Result<T, E> = Success<T, never> | Fail<never, E>

export const success = <T>(value: T): Success<T, never> => ({ success: true, value })
export const fail = <E>(error: E): Fail<never, E> => ({ success: false, error })
