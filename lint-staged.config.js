module.exports = {
	'**/*.php': [ 'npm run lint:php' ],
	'**/*.{js,mjs,ts}': [ 'npm run lint:js' ],
	'**/*.{css,scss}': [ 'npm run lint:css' ],
};
