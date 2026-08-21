var P = require('./dist/planet-generator.js');

P.configure({
  planets: {
    INTJ: 'deep',
    ENFP: 'happy',
    ISTJ: 'rock',
    ESTP: 'fire',
    INFP: 'dream',
    ESFJ: 'sun'
  }
});

var types = ['INTJ', 'ENFP', 'ISTJ', 'ESTP', 'INFP', 'ESFJ'];
var emos = ['smile', 'happy', 'laugh', 'cry', 'angry', 'sleepy'];
var mots = ['float', 'bob', 'bounce', 'sway', 'pulse', 'tremble', 'sad', 'none'];
var errs = [];

// Test all type × emotion × motion combinations
types.forEach(function(t) {
  emos.forEach(function(e) {
    mots.forEach(function(m) {
      try {
        var s = P.planetSVG(t, 104, 'Test', 'exciting', { emotion: e, motion: m });
        if (!s || s.indexOf('<svg') !== 0) errs.push(t + ' ' + e + ' ' + m + ': no SVG');
      } catch (ex) {
        errs.push(t + ' ' + e + ' ' + m + ': ' + ex.message);
      }
    });
  });
});

// Test planetMini
try { P.planetMini('INTJ', 44, 'Test'); }
catch (ex) { errs.push('mini: ' + ex.message); }

// Test all face modes
try {
  P.planetSVG('INTJ', 104, 'Test', 'exciting', { face: 'none' });
  P.planetSVG('INTJ', 104, 'Test', 'exciting', { face: 'chibi' });
  P.planetSVG('INTJ', 104, 'Test', 'exciting', { face: 'emoji' });
  P.planetSVG('INTJ', 104, 'Test', 'exciting', { face: false });
} catch (ex) { errs.push('face modes: ' + ex.message); }

// Test type validation
try {
  P.planetSVG('ABC', 104, 'Test', 'exciting');
  errs.push('should have thrown for short type');
} catch (ex) {
  if (ex.message.indexOf('invalid type code') < 0)
    errs.push('wrong error: ' + ex.message);
}

// Test aria-label
var s1 = P.planetSVG('INTJ', 104, 'Xiaoming', 'exciting');
if (s1.indexOf('role="img"') === -1) errs.push('missing role');
if (s1.indexOf('aria-label') === -1) errs.push('missing label');

// Test XSS escaping
var s2 = P.planetSVG('INTJ', 104, '<script>x()</script>', 'exciting');
if (s2.indexOf('&lt;script&gt;') === -1) errs.push('XSS not escaped');

// Test getGroup
if (P.getGroup('INTJ') !== 'NT') errs.push('getGroup INTJ');
if (P.getGroup('ENFP') !== 'NF') errs.push('getGroup ENFP');
if (P.getGroup('ISTJ') !== 'SJ') errs.push('getGroup ISTJ');
if (P.getGroup('ESTP') !== 'SP') errs.push('getGroup ESTP');

// Test configure merge (second call doesn't wipe)
P.configure({ planets: { CUSTOM: 'custom' } });
if (P.PLANET.INTJ !== 'deep') errs.push('configure merge lost INTJ');
if (P.PLANET.CUSTOM !== 'custom') errs.push('configure merge missing CUSTOM');

// Test custom types
P.configure({
  customTypes: {
    MARS: { hue: 10, group: 'SP', ring: false, moon: false },
    SATURN: { hue: 45, group: 'SJ', ring: true, moon: true },
  }
});
if (P.getGroup('MARS') !== 'SP') errs.push('custom type group MARS');
if (P.getGroup('SATURN') !== 'SJ') errs.push('custom type group SATURN');
try {
  var marsSvg = P.planetSVG('MARS', 104, 'Mars', 'exciting');
  if (marsSvg.indexOf('<svg') !== 0) errs.push('custom type MARS: no SVG');
  var saturnSvg = P.planetSVG('SATURN', 104, 'Saturn', 'exciting');
  if (saturnSvg.indexOf('<svg') !== 0) errs.push('custom type SATURN: no SVG');
} catch (ex) { errs.push('custom types: ' + ex.message); }

// Test new API functions exist
if (typeof P.planetToPNG !== 'function') errs.push('planetToPNG missing');
if (typeof P.planetDownload !== 'function') errs.push('planetDownload missing');
if (typeof P.create !== 'function') errs.push('create missing');
if (typeof P.CUSTOM_TYPES !== 'object') errs.push('CUSTOM_TYPES missing');

if (errs.length === 0) {
  console.log('ALL ' + (types.length * emos.length * mots.length + 16) + ' TESTS PASSED');
} else {
  console.log(errs.length + ' ERRORS:');
  errs.forEach(function(e) { console.log('  - ' + e); });
}