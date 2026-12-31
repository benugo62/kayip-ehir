// Yeni parçaların tek girişi
import { G, H } from './game.js';
import { modelleriYukle, EK, sakla } from './ortak.js';
import * as SV from './savas2.js';
import * as TL from './tilki2.js';
import * as CN from './canli.js';
import * as HZ from './hazine.js';
import * as FO from './foto.js';
import * as VA from './vaha.js';
import * as SK from './sarki.js';
import { ruzgar } from './ruzgar.js';
import { kilKur, kilKare, KL } from './kil.js';
import { atkiKur, atkiKare, AT, SR } from './atki.js';
export const ekYukle = modelleriYukle;
export function ekKur() { kilKur(); atkiKur(); SV.kur(); TL.kur(); CN.kur(); HZ.kur(); FO.kur(); VA.kur(); SK.kur(); H.ekSifirla = () => { SV.sifirla(); TL.sifirla(); if (!G.vahaG) VA.birak(); G.giydi = 0; }; }
export function ekKare(dt) { ruzgar(dt); kilKare(dt); atkiKare(dt); SV.kare(dt); TL.kare(dt); CN.kare(dt); HZ.kare(dt); VA.kare(dt); SK.kare(); }
export const fotoAdim = (dt) => FO.adim(dt); export const ekDbg = { AT, SR, KL, EK, sakla, SV, TL, CN, HZ, FO, VA };
