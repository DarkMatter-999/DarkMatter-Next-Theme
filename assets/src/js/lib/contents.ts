/**
 * Index of the section being read: the last heading whose top has reached
 * `offset` pixels from the top of the window. Before the first heading is
 * reached it is the first one.
 */
export function currentIndex(tops: readonly number[], offset: number): number {
	let current = 0;
	tops.forEach((top, index) => {
		if (top < offset) {
			current = index;
		}
	});
	return current;
}
