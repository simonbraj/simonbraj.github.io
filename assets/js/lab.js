// BMP lab simulation: "The route that vanished". Pure client-side; events are modelled.
(function () {
  var APP = '10.202.0.0/24', PAY = '10.200.0.0/24';
  var $ = function (id) { return document.getElementById(id); };
  var logEl = $('log'), insight = $('insight');
  var clock, st;

  function reset() {
    clock = new Date(2026, 0, 1, 17, 40, 0).getTime();
    st = { pre: true, post: true, flaps: 0, active: 'Region A', busy: false };
    logEl.innerHTML = '';
    add('route', 'edge-a', 'add', APP, '65001', 'pre-policy');
    add('route', 'edge-a', 'add', APP, '65001', 'post-policy');
    add('route', 'edge-a', 'add', PAY, '65001', 'post-policy');
    add('route', 'edge-b', 'add', PAY, '65002', 'post-policy');
    render();
    say('<strong>Baseline.</strong> edge-a advertises <code>' + APP + '</code>. The hub receives it, accepts it, and BMP records both stages. Press <b>1</b> to begin.');
  }

  function stamp() { clock += 1000 * (1 + Math.floor(Math.random() * 2)); var d = new Date(clock); return d.toTimeString().slice(0, 8); }

  function add(kind, peer, action, prefix, asn, stage) {
    var row = document.createElement('div');
    row.className = 'ev ' + action;
    row.innerHTML = '<span class="t">' + stamp() + '</span>' +
      '<span class="k">' + (stage || kind) + '</span>' +
      '<span class="a">' + action.toUpperCase() + '</span>' +
      '<span class="p">' + prefix + '</span>' +
      '<span class="m">' + peer + (asn ? ' · AS_PATH ' + asn : '') + '</span>';
    logEl.appendChild(row);
    logEl.scrollTop = logEl.scrollHeight;
  }

  function set(id, text, cls) { var e = $(id); e.textContent = text; e.className = cls || ''; }

  function render() {
    set('s-pre', st.pre ? 'present' : 'withdrawn', st.pre ? 'yes' : 'no');
    set('s-post', st.post ? 'present' : (st.pre ? 'filtered out' : 'withdrawn'), st.post ? 'yes' : 'no');
    set('s-reach', st.post ? 'yes' : 'NO', st.post ? 'yes' : 'no');
    set('s-active', st.active, 'yes');
    $('s-flaps').textContent = st.flaps;
    var link = $('link-a');
    link.setAttribute('class', 'lnk ' + (st.post ? 'ok' : (st.pre ? 'warn' : 'bad')));
    $('lbl-a').textContent = st.post ? APP : (st.pre ? APP + '  (filtered)' : APP + '  (withdrawn)');
    $('lbl-a').setAttribute('class', 'lbl pfx ' + (st.post ? 'ok' : (st.pre ? 'warn' : 'bad')));
  }

  function say(html) { insight.innerHTML = html; }

  function lock(on) {
    st.busy = on;
    document.querySelectorAll('.step').forEach(function (b) { b.disabled = on; });
  }

  var acts = {
    filter: function () {
      add('route', 'hub', 'add', APP, '65001', 'pre-policy');
      st.post = false;
      add('route', 'hub', 'del', APP, '', 'post-policy');
      render();
      say('<strong>Filtered, silently.</strong> The hub still <em>receives</em> the route (pre-policy ADD) but its inbound policy rejects it (post-policy DEL). Sessions stay Established, so <code>show bgp summary</code> looks healthy, yet users lose the service. Only BMP shows the pre/post gap.');
    },
    withdraw: function () {
      st.pre = false; st.post = false;
      add('route', 'edge-a', 'del', APP, '65001', 'pre-policy');
      add('route', 'hub', 'del', APP, '', 'post-policy');
      render();
      say('<strong>Withdrawn at the source.</strong> edge-a stops announcing the prefix. Now both stages show DEL. Compare with step 1: the timestamps tell you whether <em>they</em> stopped sending it or <em>you</em> stopped accepting it.');
    },
    restore: function () {
      st.pre = true; st.post = true;
      add('route', 'edge-a', 'add', APP, '65001', 'pre-policy');
      add('route', 'hub', 'add', APP, '65001', 'post-policy');
      render();
      say('<strong>Recovered.</strong> The prefix is advertised and accepted again. The event stream gives you the exact outage window for the post-incident review.');
    },
    churn: function (done) {
      var n = 0, total = 4;
      st.active = 'Region A';
      (function flap() {
        if (n >= total) {
          st.active = 'Region B'; st.flaps += n;
          add('route', 'hub', 'add', PAY, '65002', 'best-path');
          render();
          say('<strong>Failover, with evidence.</strong> edge-a flapped ' + total + ' times; the hub settled on Region B. BMP gives you the flap count, the timing and which path won, which is the basis for a flap-dampening or failover SLO.');
          done(); return;
        }
        add('route', 'edge-a', 'del', PAY, '65001', 'post-policy');
        st.flaps++; render();
        setTimeout(function () {
          add('route', 'edge-a', 'add', PAY, '65001', 'post-policy');
          n++; render();
          setTimeout(flap, 450);
        }, 450);
      })();
    }
  };

  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-act]'); if (!b || st.busy) return;
    var a = b.getAttribute('data-act');
    if (a === 'reset') return reset();
    lock(true);
    if (a === 'churn') acts.churn(function () { lock(false); });
    else { acts[a](); lock(false); }
  });

  if ($('log')) reset();
})();
