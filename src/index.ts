import { greeting } from '#src/greeting';

const { GREETING_NAME = 'TypeScript' } = process.env;
console.log(greeting(GREETING_NAME));
