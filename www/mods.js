// Modules that plug into the game. Each default export is a function (X) => module object. See CONTRACT.md.
import training from './training.js';
import fun from './fun.js';
import pets from './pets.js';
import coop from './coop.js';
export default [training,fun,pets,coop];
