/* A living clay doll, stacked from the transparent layers in assets/game/layers.
 *
 *   var doll = GameDoll('/', 'a');      // faces: a, b, c, d
 *   doll.give('suitcase');              // it puts the thing on
 *   doll.dress('pilot');                // outfit, hat and what goes in the raised hand
 */
(function () {
  'use strict';

  var FEMALE = { b: 1, d: 1 };
  var SLOTS = {
    suitcase: 'hand', basket: 'hand', camera: 'neck', scarf: 'neck', medal: 'neck', monocle: 'face', glasses: 'face',
    moustache: 'face', donkey: 'side', train: 'side', football: 'side', sapling: 'side',
    lion: 'side', sphinx: 'side', menorah: 'side', monkey: 'side', calf: 'side', fish: 'hand', zeppelin: 'sky', mars: 'sky'
  };

  function GameDoll(base, face) {
    var g = FEMALE[face] ? 'f' : 'm', parts = {}, worn = {}, outfit = 'plain';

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
    var head = div('d-head', layer('head', 'head-' + face), layer('lids', 'lids-' + face), layer('face'), layer('hat'));
    parts.lids.className = 'd-lids';
    var body = div('d-body', layer('body', 'body-plain-' + g), layer('palm', 'hand-l-' + face), layer('neck'), layer('hand'), arm, head);
    var move = div('d-move', div('d-side', layer('side')), body);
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
      free: function (item) { return !worn[SLOTS[item]]; },
      hop: function () { play(move, 'is-hop'); },
      no: function () { play(head, 'is-no'); },
      give: function (item) {
        var slot = SLOTS[item], im = parts[slot];
        worn[slot] = item;
        set(slot, 'item-' + item);
        im.style.opacity = 0;
        return ready(im).then(function () {
          im.style.opacity = '';
          play(im, 'is-new');
          play(move, 'is-hop');
        });
      },
      dress: function (name) {
        outfit = name;
        var next = ['body-' + name + '-' + g, 'arm-' + name, 'hand-up-' + face, 'sign-' + name, 'hat-' + name];
        return Promise.all(next.map(function (n) { var im = new Image(); im.src = src(n); return ready(im); })).then(function () {
          ['body', 'arm', 'fist', 'sign', 'hat'].forEach(function (k, i) { set(k, next[i]); });
        });
      },
      reveal: function (name) {
        var self = this;
        play(move, 'is-turn');
        return new Promise(function (done) {
          setTimeout(function () {
            self.dress(name).then(function () { play(parts.hat, 'is-new'); play(parts.sign, 'is-new'); done(); });
          }, 330);
        });
      },
      /* Bottom to top, for drawing the same doll on a canvas. */
      stack: function () {
        return ['sky', 'side', 'body', 'palm', 'neck', 'hand', 'arm', 'fist', 'sign', 'head', 'face', 'hat']
          .map(function (k) { return parts[k]; }).filter(function (im) { return !im.hidden; });
      }
    };
  }

  GameDoll.SLOTS = SLOTS;
  GameDoll.TIERS = ['', 'נדיר', 'אגדי'];

  /* Shows a rare or legendary find on a poster: rays, a seal and its name. */
  GameDoll.honour = function (card, item) {
    if (!item || !item.tier) return;
    card.dataset.tier = item.tier;
    var seal = document.createElement('span'), line = document.createElement('strong');
    seal.className = 'card-seal';
    seal.append('פריט', document.createElement('br'), GameDoll.TIERS[item.tier]);
    line.textContent = 'עם ' + item.name;
    card.append(seal);
    card.querySelector('.card-foot h1').after(line);
  };
  window.GameDoll = GameDoll;
})();
