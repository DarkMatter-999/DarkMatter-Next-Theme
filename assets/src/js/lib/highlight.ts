/** A piece of text, and whether it matched the search. */
export interface TextPart {
	text: string;
	hit: boolean;
}

/** The words searched for, from the page's query string (`s`, or `q`). */
export function searchWords(search: string): string[] {
	const params = new URLSearchParams(search);
	return (params.get('s') || params.get('q') || '').split(/\s+/).filter(Boolean);
}

/** Splits text around every occurrence of any of the words, ignoring case. */
export function splitMatches(text: string, words: readonly string[]): TextPart[] {
	if (words.length === 0) {
		return [{ text, hit: false }];
	}

	const escaped = words.map((word) => word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
	const pattern = new RegExp(`(${escaped.join('|')})`, 'giu');

	// A capturing split puts the matches at the odd positions.
	return text
		.split(pattern)
		.map((part, index) => ({ text: part, hit: index % 2 === 1 }))
		.filter((part) => part.text !== '');
}
