import fs from 'fs'; import { fillW9, fillW8BEN } from './fill.mjs';
const w9 = await fillW9(fs.readFileSync('/home/claude/taxforms/fw9.pdf'), { name: 'Test Testerson', business: "Test Testerson's Installation Company", cls: 'llc', llcCode: 'S', address: '123 Test Street', city: 'Sheridan, WY 82801', ein: '00-0000000'.replace(/0/g,'1'), sig: { typed: 'Test Testerson' } });
fs.writeFileSync('w9_test.pdf', w9);
const w8 = await fillW8BEN(fs.readFileSync('/home/claude/taxforms/fw8ben.pdf'), { name: 'Test Testerson', country: 'Canada', address: '123 Test Street', city: 'Toronto, ON M5V 1A1', foreignTin: '111 111 111', dob: '01-01-1980', sig: { typed: 'Test Testerson' } });
fs.writeFileSync('w8ben_test.pdf', w8); console.log('ok');
