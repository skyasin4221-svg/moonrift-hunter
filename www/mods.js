// Modules that plug into the game. Each default export is a function (X) => module object. See CONTRACT.md.
import training from './training.js';
import missions from './missions.js';
import base from './base.js';
import fun from './fun.js';
import pets from './pets.js';
import coop from './coop.js';
import arms from './arms.js';
import loot from './loot.js';
import village from './village.js';
import view from './view.js';
import ears from './ears.js';
import hud from './hud.js';
export default [training,missions,base,fun,pets,coop,arms,loot,village,view,ears,hud];
