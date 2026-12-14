import { greeting } from './greeting.ts';

const { GREETING_NAME = 'TypeScript' } = process.env;
console.log(greeting(GREETING_NAME));
