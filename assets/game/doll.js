/* A living clay doll, stacked from the transparent layers in assets/game/layers.
 *
 *   var doll = GameDoll('/', 'a');      // faces: a, b, c, d
 *   doll.give('suitcase');              // it puts the thing on
 *   doll.dress(character);              // from _data/game_characters.yml: becomes that person, head and all
 */
(function () {
  'use strict';

  var FEMALE = { b: 1, d: 1 };
  var SLOTS = {
    basket: 'hand', honey: 'hand', violin: 'hand', bottle: 'hand', pizza: 'hand', tarbush: 'hand', handcuffs: 'hand',
    medal: 'neck', compass: 'neck', monocle: 'face', glasses: 'face',
    train: 'floor', football: 'floor', camel: 'floor', radio: 'floor', telegraph: 'floor', lion: 'side', sphinx: 'side', menorah: 'side',
    spinning: 'side', monet: 'side', rocket: 'side', monkey: 'side', calf: 'side', zeppelin: 'sky', mars: 'sky'
  };
  // These outfits sit on a machine of their own, with a few things around them: everyone of rank 3 and 4.
  var SEATED = {
    inventor: 1, baron: 1, historian: 1, captain: 1, kinneret: 1, general: 1, press: 1, sleuth: 1, chemist: 1, minister: 1, relativity: 1,
    ark: 1, radium: 1, star: 1, tramp: 1, visionary: 1, lexicon: 1, telhai: 1, nili: 1, sun: 1, castle: 1
  };

  function GameDoll(base, face) {
    var g = FEMALE[face] ? 'f' : 'm', parts = {}, worn = {};

    function div(cls) {
      var d = document.createElement('div');
      d.className = cls;
      for (var i = 1; i < arguments.length; i++) d.append(arguments[i]);
      return d;
    }
    function src(name) { return base + 'assets/game/layers/' + name + '.webp'; }
    function layer(key, name) {
      var im = parts[key] = new Image();
      im.alt = '';
      im.draggable = false;
      set(key, name);
      return im;
    }
    function set(key, name) {
      if (name) parts[key].src = src(name);
      parts[key].hidden = !name;
    }

    var arm = div('d-arm', layer('arm', 'arm-plain'), layer('fist', 'hand-r-' + face), layer('sign'));
    var head = div('d-head', layer('head', 'head-' + face), layer('lids', 'lids-' + face), layer('face'));
    parts.lids.className = 'd-lids';
    var body = div('d-body', layer('body', 'body-plain-' + g), layer('palm', 'hand-l-' + face), layer('neck'), layer('hand'), arm, head);
    var move = div('d-move', layer('scene'), div('d-side', layer('side')), div('d-mirror', div('d-side', layer('right'))), body);
    parts.right.mirrored = true;
    var el = div('doll', div('d-shadow'), div('d-sky', layer('sky')), move);
    el.style.setProperty('--late', -(Math.random() * 4).toFixed(2) + 's');

    function play(node, cls) {
      node.classList.remove(cls);
      void node.offsetWidth;
      node.classList.add(cls);
      node.addEventListener('animationend', function end(e) {
        if (e.target !== node) return;
        node.classList.remove(cls);
        node.removeEventListener('animationend', end);
      });
    }
    function ready(im) { return im.decode ? im.decode().catch(function () {}) : Promise.resolve(); }

    move.addEventListener('click', function () { play(move, 'is-hop'); });

    return {
      el: el,
      face: face,
      gender: g,
      items: function () { return Object.keys(worn).map(function (k) { return worn[k]; }); },
      hop: function () { play(move, 'is-hop'); },
      no: function () { play(head, 'is-no'); },
      /* slot: for things on the floor, 'side' (left) or 'right' */
      give: function (item, slot) {
        slot = slot || (SLOTS[item] === 'floor' ? 'side' : SLOTS[item]);
        var im = parts[slot];
        worn[slot] = item;
        set(slot, 'item-' + item);
        im.style.opacity = 0;
        return ready(im).then(function () {
          im.style.opacity = '';
          play(im, 'is-new');
          play(move, 'is-hop');
        });
      },
      /* Glasses and a monocle come off here: real people have their own face. */
      dress: function (c) {
        delete worn.face;
        var next = {
          body: 'body-' + c.outfit + '-' + c.g, arm: 'arm-' + c.outfit, palm: 'hand-l-' + c.face, fist: 'hand-up-' + c.face, sign: 'sign-' + c.hold,
          head: 'head-' + c.id, lids: 'lids-' + c.face, scene: SEATED[c.outfit] ? 'scene-' + c.outfit : ''
        };
        return Promise.all(Object.keys(next).map(function (k) { var im = new Image(); if (!next[k]) return; im.src = src(next[k]); return ready(im); })).then(function () {
          el.classList.toggle('is-seated', !!SEATED[c.outfit]);
          Object.keys(next).forEach(function (k) { set(k, next[k]); });
          set('face', '');
        });
      },
      reveal: function (c) {
        var self = this;
        play(move, 'is-turn');
        return new Promise(function (done) {
          setTimeout(function () {
            self.dress(c).then(function () { play(parts.sign, 'is-new'); done(); });
          }, 330);
        });
      },
      /* Bottom to top, for drawing the same doll on a canvas. */
      stack: function () {
        return ['sky', 'scene', 'side', 'right', 'body', 'palm', 'neck', 'hand', 'arm', 'fist', 'sign', 'head', 'face']
          .map(function (k) { return parts[k]; }).filter(function (im) { return !im.hidden; });
      }
    };
  }

  GameDoll.SLOTS = SLOTS;
  GameDoll.SEATED = SEATED;
  GameDoll.TIERS = ['', 'נדיר', 'אגדי'];

  /* Real names can be long: they shrink to stay on one line of the poster. */
  GameDoll.fit = function (h1) { h1.style.setProperty('--fit', Math.min(1, 14 / h1.textContent.length)); };

  GameDoll.LEVELS = [0, 1, 2, 4, 5]; // rank -> background: the great and the legendary get the sun
  /* color: one of _data/game_colors.yml. The background follows how rare the card is (data-level in game.css). */
  GameDoll.paint = function (card, c, color) {
    card.dataset.level = GameDoll.LEVELS[c.rank];
    card.style.setProperty('--c-wall', color.wall);
    card.style.setProperty('--c-sun', color.sun);
  };

  /* Shows a rare or legendary find on a poster: its name, and a background at least as special. */
  GameDoll.honour = function (card, item) {
    if (!item || !item.tier) return;
    card.dataset.tier = item.tier;
    card.dataset.level = Math.max(card.dataset.level, item.tier === 2 ? 5 : 3);
    // A legendary find has its own gold and black.
    if (item.tier === 2) ['--c-wall', '--c-sun'].forEach(function (v) { card.style.removeProperty(v); });
    var line = document.createElement('strong');
    line.textContent = 'עם ' + item.name;
    card.querySelector('.card-foot h1').after(line);
  };
  window.GameDoll = GameDoll;
})();
