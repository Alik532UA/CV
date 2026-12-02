import { defineEnvVars } from '@sveltejs/kit/env';

export const variables = defineEnvVars({
	PUBLIC_AI_PROXY_URL: { public: true, schema: (input) => input }
});
