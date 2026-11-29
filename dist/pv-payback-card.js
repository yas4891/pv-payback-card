const Jt = 18300;
class de extends Map {
  constructor(e = 20) {
    super(), this.maximumEntries = e;
  }
  maximumEntries;
  get(e) {
    const t = super.get(e);
    return t !== void 0 && (super.delete(e), super.set(e, t)), t;
  }
  set(e, t) {
    for (super.has(e) && super.delete(e), super.set(e, t); this.size > this.maximumEntries; ) {
      const i = this.keys().next().value;
      if (i === void 0) break;
      super.delete(i);
    }
    return this;
  }
}
const Ae = new de(), Ee = new de();
function Z(n) {
  return n === "Wh" || n === "kWh" || n === "MWh";
}
function ye(n, e) {
  if (!(!Number.isFinite(n) || !Z(e)))
    return e === "Wh" ? n / 1e3 : e === "MWh" ? n * 1e3 : n;
}
function st(n) {
  return {
    ...n,
    display_style: n.display_style ?? "full",
    payback_date_format: n.payback_date_format ?? "absolute",
    payback_date_relative_reference: n.payback_date_relative_reference ?? "now",
    show_breakdown: n.show_breakdown ?? !0,
    show_energy_values: n.show_energy_values ?? !0,
    show_money_values: n.show_money_values ?? !0,
    show_payback_date: n.show_payback_date ?? !0,
    show_progress: n.show_progress ?? !0,
    show_contribution_segments: n.show_contribution_segments ?? !1,
    use_location_seasonality: n.use_location_seasonality ?? !1,
    annual_discount_rate: n.annual_discount_rate ?? 0,
    apply_annual_discount: n.apply_annual_discount ?? n.use_historical_statistics ?? !1
  };
}
function ee(n) {
  return n.apply_annual_discount ?? n.use_historical_statistics ?? !1;
}
function Ce(n, e, t = 0) {
  const i = t + Math.max(0, e);
  return n.map((r, s) => {
    const a = n[s + 1]?.from_kwh, o = Math.max(0, Math.min(i, a ?? i) - Math.max(t, r.from_kwh));
    return {
      ...r,
      ...a !== void 0 ? { to_kwh: a } : {},
      energy: o,
      value: o * r.price
    };
  });
}
function at(n, e, t) {
  const i = t + Math.max(0, e);
  let r = 0;
  for (let s = 0; s < n.length; s += 1) {
    const a = n[s], o = n[s + 1]?.from_kwh, c = Math.max(0, Math.min(i, o ?? i) - Math.max(t, a.from_kwh));
    r += c * a.price;
  }
  return r;
}
function Te(n, e) {
  return !n || n === "PV-Amortisation" || n === "PV payback" ? e : n;
}
function ot(n, e, t, i) {
  if (t <= 0 || n > e) return;
  const r = Math.max(1, (e.getTime() - n.getTime()) / 864e5);
  return new Date(n.getTime() + i / t * r * 864e5);
}
function E(n) {
  return new Date(n.getFullYear(), n.getMonth(), n.getDate());
}
function me(n, e, t, i) {
  const r = /^(\d{4})-(\d{2})-(\d{2})$/.exec(n), s = /* @__PURE__ */ new Date(`${n}T00:00:00`);
  if (!r || Number.isNaN(s.getTime()) || s.getFullYear() !== Number(r[1]) || s.getMonth() !== Number(r[2]) - 1 || s.getDate() !== Number(r[3]) || !Number.isFinite(i.getTime()) || !Number.isFinite(e) || e <= 0 || !Number.isFinite(t))
    return;
  const a = E(s), o = E(i), c = (Date.UTC(o.getFullYear(), o.getMonth(), o.getDate()) - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / 864e5;
  if (!Number.isFinite(c) || c <= 0) return;
  const l = t / e / (c / 365.2425) * 100;
  return Number.isFinite(l) ? l : void 0;
}
function ct(n, e) {
  const t = E(n), i = E(e), r = Date.UTC(t.getFullYear(), t.getMonth(), t.getDate()), s = Date.UTC(i.getFullYear(), i.getMonth(), i.getDate());
  if (s < r) throw new RangeError("End date must not precede start date.");
  const a = (c) => {
    const l = new Date(Date.UTC(t.getFullYear(), t.getMonth() + c, 1)), d = l.getUTCFullYear(), u = l.getUTCMonth(), h = new Date(Date.UTC(d, u + 1, 0)).getUTCDate();
    return Date.UTC(d, u, Math.min(t.getDate(), h));
  };
  let o = (i.getFullYear() - t.getFullYear()) * 12 + i.getMonth() - t.getMonth();
  return a(o) > s && (o -= 1), {
    years: Math.floor(o / 12),
    months: o % 12,
    days: Math.round((s - a(o)) / 864e5)
  };
}
function j(n, e) {
  const t = new Date(n.getFullYear(), 0, 0), i = Math.round((E(n).getTime() - t.getTime()) / 864e5), r = e * Math.PI / 180, s = 0.409 * Math.sin(2 * Math.PI * i / 365 - 1.39), a = -Math.tan(r) * Math.tan(s), o = Math.acos(Math.max(-1, Math.min(1, a))), c = o * Math.sin(r) * Math.sin(s) + Math.cos(r) * Math.cos(s) * Math.sin(o);
  return Math.max(0, c);
}
function lt(n, e, t, i, r) {
  const s = /* @__PURE__ */ new Date(`${n}T00:00:00`);
  if (Number.isNaN(s.getTime()) || !Number.isFinite(e.getTime()) || !Number.isFinite(t) || t <= 0 || !Number.isFinite(i) || i <= 0 || !Number.isFinite(r) || r < -90 || r > 90 || s > e)
    return;
  const a = E(e);
  let o = 0;
  for (let h = E(s); h <= a; h.setDate(h.getDate() + 1))
    o += j(h, r);
  if (!Number.isFinite(o) || o <= 0) return;
  const c = t / o, l = Math.max(1e-9, i * Number.EPSILON * 16);
  if (t >= i) {
    let h = 0;
    for (let w = E(s); w <= a; w.setDate(w.getDate() + 1))
      if (h += j(w, r) * c, h >= i - l) return new Date(w);
    return;
  }
  let d = t;
  const u = new Date(a);
  for (let h = 0; h < 18300; h += 1) {
    if (d >= i - l) return new Date(u);
    u.setDate(u.getDate() + 1), d += j(u, r) * c;
  }
}
function re(n, e) {
  return typeof n == "number" && Number.isFinite(n) && n >= -90 && n <= 90 && typeof e == "number" && Number.isFinite(e) && e >= -180 && e <= 180;
}
function H(n) {
  return [
    n.getFullYear(),
    String(n.getMonth() + 1).padStart(2, "0"),
    String(n.getDate()).padStart(2, "0")
  ].join("-");
}
function le(n, e, t) {
  const i = Math.max(
    0,
    (E(n).getTime() - E(e).getTime()) / 864e5
  );
  return 1 / (1 + t / 100) ** (i / 365.2425);
}
function ut(n) {
  const e = n.start ?? n.start_time;
  if (typeof e == "number")
    return !Number.isFinite(e) || Number.isNaN(new Date(e).getTime()) ? void 0 : H(new Date(e));
  if (!(typeof e != "string" || Number.isNaN(new Date(e).getTime())))
    return e.slice(0, 10);
}
function ae(n) {
  const e = /* @__PURE__ */ new Map();
  let t;
  for (const i of n ?? []) {
    const r = ut(i), s = typeof i.sum == "number" ? i.sum : Number.NaN;
    if (!r || !Number.isFinite(s)) {
      t = void 0;
      continue;
    }
    if (t !== void 0) {
      const a = s - t;
      a >= 0 && e.set(r, a);
    }
    t = s;
  }
  return e;
}
function Me(n, e) {
  const t = ae(e?.[n.export_energy_entity]), i = n.self_consumption_entity ? ae(e?.[n.self_consumption_entity]) : void 0, r = n.production_energy_entity ? ae(e?.[n.production_energy_entity]) : void 0, s = new Map(
    (n.individual_consumers ?? []).map((o) => [
      o.entity,
      ae(e?.[o.entity])
    ])
  );
  return [.../* @__PURE__ */ new Set([
    ...t.keys(),
    ...i?.keys() ?? [],
    ...r?.keys() ?? []
  ])].sort().flatMap((o) => {
    const c = t.get(o);
    if (c === void 0) return [];
    const l = i ? i.get(o) : r?.get(o) === void 0 ? void 0 : Math.max(0, r.get(o) - c);
    return l === void 0 || !Number.isFinite(l) || l < 0 ? [] : [
      {
        date: o,
        selfConsumption: l,
        exported: c,
        ...s.size > 0 ? {
          individualConsumers: Object.fromEntries(
            [...s].map(([d, u]) => [d, u.get(o) ?? 0])
          )
        } : {}
      }
    ];
  });
}
function qe(n, e) {
  const t = n.self_consumption_entity ? ["direct", n.self_consumption_entity, n.export_energy_entity] : ["derived", n.production_energy_entity, n.export_energy_entity];
  return JSON.stringify([
    t,
    (n.individual_consumers ?? []).map((i) => i.entity),
    n.start_date,
    e
  ]);
}
function dt(n, e, t = /* @__PURE__ */ new Date()) {
  if (!n.callWS || !ee(e) || (e.annual_discount_rate ?? 0) <= 0)
    return;
  const i = /* @__PURE__ */ new Date(`${e.start_date}T00:00:00`);
  if (Number.isNaN(i.getTime()) || Number.isNaN(t.getTime())) return;
  const r = E(i);
  r.setDate(r.getDate() - 1);
  const s = E(t), a = E(t);
  a.setDate(a.getDate() - 1);
  const o = H(a), c = qe(e, o), l = Ae.get(c);
  if (l) return l;
  const d = e.self_consumption_entity ? [e.self_consumption_entity, e.export_energy_entity] : [e.production_energy_entity, e.export_energy_entity];
  d.push(...(e.individual_consumers ?? []).map((h) => h.entity));
  const u = n.callWS({
    type: "recorder/statistics_during_period",
    start_time: `${H(r)}T00:00:00`,
    end_time: `${H(s)}T00:00:00`,
    statistic_ids: d,
    period: "day",
    types: ["sum"]
  }).then(
    (h) => h && typeof h == "object" ? h : void 0
  ).catch(() => {
  });
  return Ae.set(c, u), u;
}
function Je(n, e, t, i) {
  const r = n.use_location_seasonality && re(i?.latitude, i?.longitude), s = [], a = E(t);
  for (let c = E(e); c <= a; c.setDate(c.getDate() + 1))
    s.push({
      date: H(c),
      weight: r ? j(c, i.latitude) : 1
    });
  return s.reduce((c, l) => c + l.weight, 0) > 0 ? s : s.map((c) => ({ ...c, weight: 1 }));
}
function Ge(n, e, t, i, r, s, a = []) {
  const o = /* @__PURE__ */ new Date(`${n.start_date}T00:00:00`);
  if (Number.isNaN(o.getTime()) || o > i) return [];
  const c = Je(n, o, i, r), l = new Map((s ?? []).map((b) => [b.date, b])), d = (b, g) => {
    const $ = c.map(({ date: v }) => Math.max(0, l.get(v)?.[g] ?? 0)), x = $.reduce((v, k) => v + k, 0), p = c.reduce(
      (v, k, P) => v + ($[P] > 0 ? 0 : k.weight),
      0
    ), M = c.map((v, k) => x > 0 && $[k] > 0 ? $[k] : p > 0 ? b * v.weight / p : 0), D = M.reduce((v, k) => v + k, 0);
    return D > 0 ? M.map((v) => v * b / D) : M;
  }, u = d(Math.max(0, e), "selfConsumption"), h = d(Math.max(0, t), "exported"), C = [...new Map(
    a.map((b) => {
      const g = c.map(
        ({ date: D }) => Math.max(0, l.get(D)?.individualConsumers?.[b.entity] ?? 0)
      ), $ = g.reduce((D, v) => D + v, 0), x = c.reduce(
        (D, v, k) => D + (g[k] > 0 ? 0 : v.weight),
        0
      ), p = c.map((D, v) => $ > 0 && g[v] > 0 ? g[v] : x > 0 ? b.energy * D.weight / x : 0), M = p.reduce((D, v) => D + v, 0);
      return [
        b.entity,
        M > 0 ? p.map((D) => D * b.energy / M) : p
      ];
    })
  )];
  return c.map((b, g) => ({
    date: b.date,
    selfConsumption: u[g],
    exported: h[g],
    individualConsumers: Object.fromEntries(
      C.map(([$, x]) => [$, x[g]])
    )
  }));
}
function pt(n, e, t, i) {
  const r = /* @__PURE__ */ new Date(`${n.start_date}T00:00:00`), s = n.annual_discount_rate ?? 0;
  let a = 0;
  const o = {};
  let c = 0, l = 0, d;
  for (const g of t) {
    const $ = /* @__PURE__ */ new Date(`${g.date}T00:00:00`), x = le($, r, s), p = (n.individual_consumers ?? []).reduce(
      (k, P) => k + (g.individualConsumers?.[P.entity] ?? 0),
      0
    ), M = Math.max(0, g.selfConsumption - p) * (n.electricity_price ?? 0) * x, D = g.exported * n.feed_in_tariff * x;
    a += M;
    let v = 0;
    for (const k of n.individual_consumers ?? []) {
      const P = (g.individualConsumers?.[k.entity] ?? 0) * k.value_per_kwh * x;
      o[k.entity] = (o[k.entity] ?? 0) + P, v += P;
    }
    c += D, l += M + v + D, !d && l >= n.investment_cost && (d = $);
  }
  if (d)
    return { regularValue: a, individualValues: o, exportValue: c, paybackDate: d };
  const u = n.use_location_seasonality && re(i?.latitude, i?.longitude), h = t.reduce(
    (g, $) => g + (u ? j(/* @__PURE__ */ new Date(`${$.date}T00:00:00`), i.latitude) : 1),
    0
  ), w = t.reduce(
    (g, $) => g + Math.max(
      0,
      $.selfConsumption - (n.individual_consumers ?? []).reduce(
        (x, p) => x + ($.individualConsumers?.[p.entity] ?? 0),
        0
      )
    ) * (n.electricity_price ?? 0) + (n.individual_consumers ?? []).reduce(
      (x, p) => x + ($.individualConsumers?.[p.entity] ?? 0) * p.value_per_kwh,
      0
    ) + $.exported * n.feed_in_tariff,
    0
  );
  if (h <= 0 || w <= 0)
    return { regularValue: a, individualValues: o, exportValue: c };
  const C = w / h, b = E(e);
  for (let g = 0; g < 18300; g += 1) {
    b.setDate(b.getDate() + 1);
    const $ = u ? j(b, i.latitude) : 1;
    if (l += C * $ * le(b, r, s), l >= n.investment_cost)
      return { regularValue: a, individualValues: o, exportValue: c, paybackDate: new Date(b) };
  }
  return { regularValue: a, individualValues: o, exportValue: c };
}
function ht(n, e, t, i, r, s, a, o, c) {
  const l = Ce(e, i), d = ee(n) ? n.annual_discount_rate ?? 0 : 0, u = s.map((S) => ({
    ...S,
    value: S.energy * S.value_per_kwh
  }));
  let h = r * n.feed_in_tariff;
  const w = l.reduce((S, f) => S + f.value, 0) + u.reduce((S, f) => S + f.value, 0) + h;
  let C = w, b;
  const g = /* @__PURE__ */ new Date(`${n.start_date}T00:00:00`), $ = Math.max(1e-9, n.investment_cost * Number.EPSILON * 16);
  if (d > 0 || w >= n.investment_cost) {
    const S = Ge(
      n,
      t,
      r,
      a,
      o,
      c,
      s
    ), f = S.map(
      (T) => Math.max(
        0,
        T.selfConsumption - s.reduce(
          (N, O) => N + (T.individualConsumers?.[O.entity] ?? 0),
          0
        )
      )
    ), A = f.reduce((T, N) => T + N, 0);
    d > 0 && (l.forEach((T) => {
      T.value = 0;
    }), u.forEach((T) => {
      T.value = 0;
    }), h = 0);
    let W = 0, R = 0;
    S.forEach((T, N) => {
      const O = /* @__PURE__ */ new Date(`${T.date}T00:00:00`), y = le(O, g, d), F = A > 0 ? f[N] * i / A : 0, De = Ce(e, F, W);
      W += F;
      let _e = De.reduce((V, K) => V + K.value, 0) * y;
      d > 0 && De.forEach((V, K) => {
        l[K].value += V.value * y;
      });
      for (const V of u) {
        const K = (T.individualConsumers?.[V.entity] ?? 0) * V.value_per_kwh * y;
        _e += K, d > 0 && (V.value += K);
      }
      const Se = T.exported * n.feed_in_tariff * y;
      _e += Se, d > 0 && (h += Se), R += _e, !b && R >= n.investment_cost - $ && (b = O);
    }), d > 0 && (C = R);
  }
  const x = {
    ownValue: l.reduce((S, f) => S + f.value, 0) + u.reduce((S, f) => S + f.value, 0),
    exportValue: h,
    individualConsumers: u,
    electricityPriceTiers: l,
    paybackDate: b
  };
  if (b || Number.isNaN(g.getTime()) || !Number.isFinite(a.getTime()) || g > a)
    return x;
  const p = n.use_location_seasonality && re(o?.latitude, o?.longitude), M = p ? Je(n, g, a, o).reduce((S, f) => S + f.weight, 0) : Math.max(1, (a.getTime() - g.getTime()) / 864e5);
  if (M <= 0) return x;
  const D = i / M, v = (s.reduce((S, f) => S + f.energy * f.value_per_kwh, 0) + r * n.feed_in_tariff) / M;
  let k = i;
  const P = E(a);
  for (let S = 0; S < 18300; S += 1) {
    P.setDate(P.getDate() + 1);
    const f = p ? j(P, o.latitude) : 1, A = D * f, W = at(e, A, k);
    if (k += A, C += (W + v * f) * le(P, g, d), C >= n.investment_cost - $)
      return { ...x, paybackDate: new Date(P) };
  }
  return x;
}
function oe(n, e, t, i = /* @__PURE__ */ new Date(), r, s, a = {}) {
  const o = Math.max(0, t - (n.export_energy_baseline ?? 0)), c = n.self_consumption_entity ? Math.max(0, e - (n.self_consumption_baseline ?? 0)) : Math.max(
    0,
    e - (n.production_energy_baseline ?? 0) - o
  ), l = (n.individual_consumers ?? []).map((f) => ({
    ...f,
    energy: Math.max(
      0,
      (a[f.entity] ?? 0) - (f.baseline ?? 0)
    ),
    value: 0
  })), d = l.reduce((f, A) => f + A.energy, 0), u = Math.max(0, c - d), h = d > c;
  if (n.electricity_pricing?.mode === "tiers") {
    const f = ht(
      n,
      n.electricity_pricing.tiers,
      c,
      u,
      o,
      l,
      i,
      r,
      s
    ), A = f.ownValue + f.exportValue;
    return {
      selfConsumption: c,
      regularSelfConsumption: u,
      individualConsumptionExceedsTotal: h,
      exported: o,
      ...f,
      benefit: A,
      annualReturn: me(n.start_date, n.investment_cost, A, i),
      progress: Math.min(100, A / n.investment_cost * 100)
    };
  }
  const w = u * (n.electricity_price ?? 0), C = l.map((f) => ({
    ...f,
    value: f.energy * f.value_per_kwh
  })), b = w + C.reduce((f, A) => f + A.value, 0), g = o * n.feed_in_tariff;
  if (ee(n) && (n.annual_discount_rate ?? 0) > 0) {
    const f = Ge(
      n,
      c,
      o,
      i,
      r,
      s,
      l
    ), A = pt(n, i, f, r), W = l.map((N) => ({
      ...N,
      value: A.individualValues[N.entity] ?? 0
    })), R = A.regularValue + W.reduce((N, O) => N + O.value, 0), T = R + A.exportValue;
    return {
      selfConsumption: c,
      regularSelfConsumption: u,
      individualConsumers: W,
      individualConsumptionExceedsTotal: h,
      exported: o,
      ownValue: R,
      exportValue: A.exportValue,
      benefit: T,
      annualReturn: me(n.start_date, n.investment_cost, T, i),
      progress: Math.min(100, T / n.investment_cost * 100),
      paybackDate: A.paybackDate
    };
  }
  const $ = b, x = g, p = $ + x, M = Math.min(100, p / n.investment_cost * 100), D = /* @__PURE__ */ new Date(`${n.start_date}T00:00:00`), v = ot(D, i, p, n.investment_cost), k = r?.latitude, P = r?.longitude, S = n.use_location_seasonality && re(k, P) ? lt(
    n.start_date,
    i,
    p,
    n.investment_cost,
    k
  ) ?? v : v;
  return {
    selfConsumption: c,
    regularSelfConsumption: u,
    individualConsumers: C,
    individualConsumptionExceedsTotal: h,
    exported: o,
    ownValue: $,
    exportValue: x,
    benefit: p,
    annualReturn: me(n.start_date, n.investment_cost, p, i),
    progress: M,
    paybackDate: S
  };
}
function _t(n, e, t, i = /* @__PURE__ */ new Date(), r, s, a = n.annual_discount_rate ?? 3, o = {}) {
  const c = {
    ...n,
    apply_annual_discount: !1,
    use_historical_statistics: !1
  };
  return {
    linear: oe(
      { ...c, use_location_seasonality: !1, annual_discount_rate: 0 },
      e,
      t,
      i,
      r,
      s,
      o
    ),
    seasonal: oe(
      { ...c, use_location_seasonality: !0, annual_discount_rate: 0 },
      e,
      t,
      i,
      r,
      s,
      o
    ),
    discounted: oe(
      {
        ...c,
        use_location_seasonality: !0,
        annual_discount_rate: a,
        apply_annual_discount: !0
      },
      e,
      t,
      i,
      r,
      s,
      o
    )
  };
}
function G(n, e) {
  const t = !!n.self_consumption_entity;
  return `pv-payback-card:last-valid:${JSON.stringify([
    t ? "direct-self-consumption" : "derived-self-consumption",
    t ? n.self_consumption_entity : n.production_energy_entity,
    n.export_energy_entity,
    n.start_date,
    n.self_consumption_baseline ?? 0,
    n.production_energy_baseline ?? 0,
    n.export_energy_baseline ?? 0,
    n.individual_consumers ?? []
  ])}:${e}`;
}
function mt(n, e) {
  if (n)
    for (let t = n.length - 1; t >= 0; t -= 1) {
      const i = n[t], r = i.s ?? i.state;
      if (typeof r == "string" && r.trim() === "" || r === null || r === void 0)
        continue;
      const s = typeof r == "number" ? r : Number(r), a = ye(s, e);
      if (a === void 0 || a < 0) continue;
      const o = typeof i.last_updated == "string" ? i.last_updated : typeof i.lu == "number" && Number.isFinite(i.lu) ? new Date(i.lu * 1e3).toISOString() : void 0;
      return { value: a, timestamp: o };
    }
}
function gt(n, e, t = /* @__PURE__ */ new Date()) {
  const i = Object.keys(e).sort();
  if (!n.callWS || i.length === 0 || Number.isNaN(t.getTime())) return;
  const r = Math.floor(t.getTime() / (300 * 1e3)), s = JSON.stringify([i, r]), a = Ee.get(s);
  if (a) return a;
  const o = new Date(t.getTime() - 1440 * 60 * 1e3), c = n.callWS({
    type: "history/history_during_period",
    start_time: o.toISOString(),
    end_time: t.toISOString(),
    entity_ids: i,
    include_start_time_state: !0,
    significant_changes_only: !0,
    minimal_response: !0,
    no_attributes: !0
  }).then((l) => {
    if (!l || typeof l != "object") return {};
    const d = l;
    return Object.fromEntries(
      i.flatMap((u) => {
        const h = mt(d[u], e[u]);
        return h ? [[u, h]] : [];
      })
    );
  }).catch(() => ({}));
  return Ee.set(s, c), c;
}
function ft(n) {
  if (n)
    try {
      const e = JSON.parse(n);
      return typeof e.value != "number" || !Number.isFinite(e.value) || e.value < 0 ? void 0 : {
        value: e.value,
        timestamp: typeof e.timestamp == "string" ? e.timestamp : void 0
      };
    } catch {
      return;
    }
}
function Pe(n, e) {
  try {
    return ft(n.getItem(e));
  } catch {
    return;
  }
}
function yt(n, e) {
  return n !== void 0 && n >= 0 ? e && n < e.value ? { value: e.value, cached: !0, regression: !0 } : { value: n, cached: !1, regression: !1 } : e ? { value: e.value, cached: !0, regression: !1 } : { cached: !1, regression: !1 };
}
function Xe(n) {
  if (n === void 0) return;
  if (!n || typeof n != "object" || Array.isArray(n)) return "mode";
  const e = n;
  if (e.mode === "fixed") return;
  if (e.mode !== "tiers") return "mode";
  if (!Array.isArray(e.tiers) || e.tiers.length === 0) return "tiers";
  let t = -1;
  for (const [i, r] of e.tiers.entries()) {
    if (!r || typeof r != "object" || Array.isArray(r)) return "tiers";
    const s = r;
    if (!Number.isFinite(s.from_kwh) || s.from_kwh < 0 || (i === 0 ? s.from_kwh !== 0 : s.from_kwh <= t))
      return "from_kwh";
    if (!Number.isFinite(s.price) || s.price < 0) return "price";
    t = s.from_kwh;
  }
}
function vt(n) {
  if (n.display_style !== void 0 && !["full", "compact"].includes(n.display_style))
    return "display_style";
  if (n.payback_date_format !== void 0 && !["absolute", "relative"].includes(n.payback_date_format))
    return "payback_date_format";
  if (n.payback_date_relative_reference !== void 0 && !["now", "start_date"].includes(n.payback_date_relative_reference))
    return "payback_date_relative_reference";
  if (!n.start_date || Number.isNaN((/* @__PURE__ */ new Date(`${n.start_date}T00:00:00`)).getTime()))
    return "start_date";
  const e = Xe(n.electricity_pricing);
  if (e) return `electricity_pricing.${e}`;
  if (n.electricity_pricing?.mode !== "tiers" && (!Number.isFinite(n.electricity_price) || n.electricity_price < 0))
    return "electricity_price";
  for (const i of ["investment_cost", "feed_in_tariff"])
    if (!Number.isFinite(n[i]) || n[i] < 0) return i;
  if (n.investment_cost <= 0) return "investment_cost";
  for (const i of [
    "self_consumption_baseline",
    "production_energy_baseline",
    "export_energy_baseline"
  ]) {
    const r = n[i];
    if (r !== void 0 && !Number.isFinite(r)) return i;
  }
  if (!Number.isFinite(n.annual_discount_rate ?? 0) || (n.annual_discount_rate ?? 0) < 0)
    return "annual_discount_rate";
  const t = /* @__PURE__ */ new Set();
  for (const i of n.individual_consumers ?? []) {
    if (!i.name?.trim()) return "individual_consumers.name";
    if (!i.entity?.trim() || t.has(i.entity)) return "individual_consumers.entity";
    if (t.add(i.entity), !Number.isFinite(i.value_per_kwh) || i.value_per_kwh < 0)
      return "individual_consumers.value_per_kwh";
    if (i.baseline !== void 0 && !Number.isFinite(i.baseline))
      return "individual_consumers.baseline";
  }
  if (!n.export_energy_entity || !n.self_consumption_entity && !n.production_energy_entity)
    return "energy entity";
}
function bt(n) {
  if (!n || typeof n != "object" || Array.isArray(n))
    throw new Error("Invalid configuration: expected an object.");
  const e = n;
  if (e.type !== "custom:pv-payback-card")
    throw new Error("Invalid configuration: type must be custom:pv-payback-card.");
  if (typeof e.export_energy_entity != "string" || !e.export_energy_entity.trim())
    throw new Error("Invalid configuration: export_energy_entity is required.");
  const t = typeof e.self_consumption_entity == "string" && e.self_consumption_entity.trim().length > 0, i = typeof e.production_energy_entity == "string" && e.production_energy_entity.trim().length > 0;
  if (!t && !i)
    throw new Error(
      "Invalid configuration: self_consumption_entity or production_energy_entity is required."
    );
  if (e.individual_consumers !== void 0) {
    if (!Array.isArray(e.individual_consumers))
      throw new Error("Invalid configuration: individual_consumers must be an array.");
    for (const r of e.individual_consumers)
      if (!r || typeof r != "object" || typeof r.name != "string" || typeof r.entity != "string" || typeof r.value_per_kwh != "number" || r.baseline !== void 0 && typeof r.baseline != "number")
        throw new Error("Invalid configuration: malformed individual consumer.");
  }
}
const ce = globalThis, be = ce.ShadowRoot && (ce.ShadyCSS === void 0 || ce.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, $e = /* @__PURE__ */ Symbol(), Ne = /* @__PURE__ */ new WeakMap();
let Ze = class {
  constructor(e, t, i) {
    if (this._$cssResult$ = !0, i !== $e) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = e, this.t = t;
  }
  get styleSheet() {
    let e = this.o;
    const t = this.t;
    if (be && e === void 0) {
      const i = t !== void 0 && t.length === 1;
      i && (e = Ne.get(t)), e === void 0 && ((this.o = e = new CSSStyleSheet()).replaceSync(this.cssText), i && Ne.set(t, e));
    }
    return e;
  }
  toString() {
    return this.cssText;
  }
};
const $t = (n) => new Ze(typeof n == "string" ? n : n + "", void 0, $e), Qe = (n, ...e) => {
  const t = n.length === 1 ? n[0] : e.reduce((i, r, s) => i + ((a) => {
    if (a._$cssResult$ === !0) return a.cssText;
    if (typeof a == "number") return a;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + a + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(r) + n[s + 1], n[0]);
  return new Ze(t, n, $e);
}, wt = (n, e) => {
  if (be) n.adoptedStyleSheets = e.map((t) => t instanceof CSSStyleSheet ? t : t.styleSheet);
  else for (const t of e) {
    const i = document.createElement("style"), r = ce.litNonce;
    r !== void 0 && i.setAttribute("nonce", r), i.textContent = t.cssText, n.appendChild(i);
  }
}, Oe = be ? (n) => n : (n) => n instanceof CSSStyleSheet ? ((e) => {
  let t = "";
  for (const i of e.cssRules) t += i.cssText;
  return $t(t);
})(n) : n;
const { is: xt, defineProperty: kt, getOwnPropertyDescriptor: Dt, getOwnPropertyNames: St, getOwnPropertySymbols: At, getPrototypeOf: Et } = Object, pe = globalThis, We = pe.trustedTypes, Ct = We ? We.emptyScript : "", Tt = pe.reactiveElementPolyfillSupport, Q = (n, e) => n, ve = { toAttribute(n, e) {
  switch (e) {
    case Boolean:
      n = n ? Ct : null;
      break;
    case Object:
    case Array:
      n = n == null ? n : JSON.stringify(n);
  }
  return n;
}, fromAttribute(n, e) {
  let t = n;
  switch (e) {
    case Boolean:
      t = n !== null;
      break;
    case Number:
      t = n === null ? null : Number(n);
      break;
    case Object:
    case Array:
      try {
        t = JSON.parse(n);
      } catch {
        t = null;
      }
  }
  return t;
} }, et = (n, e) => !xt(n, e), Re = { attribute: !0, type: String, converter: ve, reflect: !1, useDefault: !1, hasChanged: et };
Symbol.metadata ??= /* @__PURE__ */ Symbol("metadata"), pe.litPropertyMetadata ??= /* @__PURE__ */ new WeakMap();
let Y = class extends HTMLElement {
  static addInitializer(e) {
    this._$Ei(), (this.l ??= []).push(e);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(e, t = Re) {
    if (t.state && (t.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(e) && ((t = Object.create(t)).wrapped = !0), this.elementProperties.set(e, t), !t.noAccessor) {
      const i = /* @__PURE__ */ Symbol(), r = this.getPropertyDescriptor(e, i, t);
      r !== void 0 && kt(this.prototype, e, r);
    }
  }
  static getPropertyDescriptor(e, t, i) {
    const { get: r, set: s } = Dt(this.prototype, e) ?? { get() {
      return this[t];
    }, set(a) {
      this[t] = a;
    } };
    return { get: r, set(a) {
      const o = r?.call(this);
      s?.call(this, a), this.requestUpdate(e, o, i);
    }, configurable: !0, enumerable: !0 };
  }
  static getPropertyOptions(e) {
    return this.elementProperties.get(e) ?? Re;
  }
  static _$Ei() {
    if (this.hasOwnProperty(Q("elementProperties"))) return;
    const e = Et(this);
    e.finalize(), e.l !== void 0 && (this.l = [...e.l]), this.elementProperties = new Map(e.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(Q("finalized"))) return;
    if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(Q("properties"))) {
      const t = this.properties, i = [...St(t), ...At(t)];
      for (const r of i) this.createProperty(r, t[r]);
    }
    const e = this[Symbol.metadata];
    if (e !== null) {
      const t = litPropertyMetadata.get(e);
      if (t !== void 0) for (const [i, r] of t) this.elementProperties.set(i, r);
    }
    this._$Eh = /* @__PURE__ */ new Map();
    for (const [t, i] of this.elementProperties) {
      const r = this._$Eu(t, i);
      r !== void 0 && this._$Eh.set(r, t);
    }
    this.elementStyles = this.finalizeStyles(this.styles);
  }
  static finalizeStyles(e) {
    const t = [];
    if (Array.isArray(e)) {
      const i = new Set(e.flat(1 / 0).reverse());
      for (const r of i) t.unshift(Oe(r));
    } else e !== void 0 && t.push(Oe(e));
    return t;
  }
  static _$Eu(e, t) {
    const i = t.attribute;
    return i === !1 ? void 0 : typeof i == "string" ? i : typeof e == "string" ? e.toLowerCase() : void 0;
  }
  constructor() {
    super(), this._$Ep = void 0, this.isUpdatePending = !1, this.hasUpdated = !1, this._$Em = null, this._$Ev();
  }
  _$Ev() {
    this._$ES = new Promise((e) => this.enableUpdating = e), this._$AL = /* @__PURE__ */ new Map(), this._$E_(), this.requestUpdate(), this.constructor.l?.forEach((e) => e(this));
  }
  addController(e) {
    (this._$EO ??= /* @__PURE__ */ new Set()).add(e), this.renderRoot !== void 0 && this.isConnected && e.hostConnected?.();
  }
  removeController(e) {
    this._$EO?.delete(e);
  }
  _$E_() {
    const e = /* @__PURE__ */ new Map(), t = this.constructor.elementProperties;
    for (const i of t.keys()) this.hasOwnProperty(i) && (e.set(i, this[i]), delete this[i]);
    e.size > 0 && (this._$Ep = e);
  }
  createRenderRoot() {
    const e = this.shadowRoot ?? this.attachShadow(this.constructor.shadowRootOptions);
    return wt(e, this.constructor.elementStyles), e;
  }
  connectedCallback() {
    this.renderRoot ??= this.createRenderRoot(), this.enableUpdating(!0), this._$EO?.forEach((e) => e.hostConnected?.());
  }
  enableUpdating(e) {
  }
  disconnectedCallback() {
    this._$EO?.forEach((e) => e.hostDisconnected?.());
  }
  attributeChangedCallback(e, t, i) {
    this._$AK(e, i);
  }
  _$ET(e, t) {
    const i = this.constructor.elementProperties.get(e), r = this.constructor._$Eu(e, i);
    if (r !== void 0 && i.reflect === !0) {
      const s = (i.converter?.toAttribute !== void 0 ? i.converter : ve).toAttribute(t, i.type);
      this._$Em = e, s == null ? this.removeAttribute(r) : this.setAttribute(r, s), this._$Em = null;
    }
  }
  _$AK(e, t) {
    const i = this.constructor, r = i._$Eh.get(e);
    if (r !== void 0 && this._$Em !== r) {
      const s = i.getPropertyOptions(r), a = typeof s.converter == "function" ? { fromAttribute: s.converter } : s.converter?.fromAttribute !== void 0 ? s.converter : ve;
      this._$Em = r;
      const o = a.fromAttribute(t, s.type);
      this[r] = o ?? this._$Ej?.get(r) ?? o, this._$Em = null;
    }
  }
  requestUpdate(e, t, i, r = !1, s) {
    if (e !== void 0) {
      const a = this.constructor;
      if (r === !1 && (s = this[e]), i ??= a.getPropertyOptions(e), !((i.hasChanged ?? et)(s, t) || i.useDefault && i.reflect && s === this._$Ej?.get(e) && !this.hasAttribute(a._$Eu(e, i)))) return;
      this.C(e, t, i);
    }
    this.isUpdatePending === !1 && (this._$ES = this._$EP());
  }
  C(e, t, { useDefault: i, reflect: r, wrapped: s }, a) {
    i && !(this._$Ej ??= /* @__PURE__ */ new Map()).has(e) && (this._$Ej.set(e, a ?? t ?? this[e]), s !== !0 || a !== void 0) || (this._$AL.has(e) || (this.hasUpdated || i || (t = void 0), this._$AL.set(e, t)), r === !0 && this._$Em !== e && (this._$Eq ??= /* @__PURE__ */ new Set()).add(e));
  }
  async _$EP() {
    this.isUpdatePending = !0;
    try {
      await this._$ES;
    } catch (t) {
      Promise.reject(t);
    }
    const e = this.scheduleUpdate();
    return e != null && await e, !this.isUpdatePending;
  }
  scheduleUpdate() {
    return this.performUpdate();
  }
  performUpdate() {
    if (!this.isUpdatePending) return;
    if (!this.hasUpdated) {
      if (this.renderRoot ??= this.createRenderRoot(), this._$Ep) {
        for (const [r, s] of this._$Ep) this[r] = s;
        this._$Ep = void 0;
      }
      const i = this.constructor.elementProperties;
      if (i.size > 0) for (const [r, s] of i) {
        const { wrapped: a } = s, o = this[r];
        a !== !0 || this._$AL.has(r) || o === void 0 || this.C(r, void 0, s, o);
      }
    }
    let e = !1;
    const t = this._$AL;
    try {
      e = this.shouldUpdate(t), e ? (this.willUpdate(t), this._$EO?.forEach((i) => i.hostUpdate?.()), this.update(t)) : this._$EM();
    } catch (i) {
      throw e = !1, this._$EM(), i;
    }
    e && this._$AE(t);
  }
  willUpdate(e) {
  }
  _$AE(e) {
    this._$EO?.forEach((t) => t.hostUpdated?.()), this.hasUpdated || (this.hasUpdated = !0, this.firstUpdated(e)), this.updated(e);
  }
  _$EM() {
    this._$AL = /* @__PURE__ */ new Map(), this.isUpdatePending = !1;
  }
  get updateComplete() {
    return this.getUpdateComplete();
  }
  getUpdateComplete() {
    return this._$ES;
  }
  shouldUpdate(e) {
    return !0;
  }
  update(e) {
    this._$Eq &&= this._$Eq.forEach((t) => this._$ET(t, this[t])), this._$EM();
  }
  updated(e) {
  }
  firstUpdated(e) {
  }
};
Y.elementStyles = [], Y.shadowRootOptions = { mode: "open" }, Y[Q("elementProperties")] = /* @__PURE__ */ new Map(), Y[Q("finalized")] = /* @__PURE__ */ new Map(), Tt?.({ ReactiveElement: Y }), (pe.reactiveElementVersions ??= []).push("2.1.2");
const we = globalThis, Fe = (n) => n, ue = we.trustedTypes, Ue = ue ? ue.createPolicy("lit-html", { createHTML: (n) => n }) : void 0, tt = "$lit$", U = `lit$${Math.random().toFixed(9).slice(2)}$`, it = "?" + U, Mt = `<${it}>`, B = document, te = () => B.createComment(""), ie = (n) => n === null || typeof n != "object" && typeof n != "function", xe = Array.isArray, Pt = (n) => xe(n) || typeof n?.[Symbol.iterator] == "function", ge = `[ 	
\f\r]`, X = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, Ve = /-->/g, ze = />/g, z = RegExp(`>|${ge}(?:([^\\s"'>=/]+)(${ge}*=${ge}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), Ie = /'/g, je = /"/g, nt = /^(?:script|style|textarea|title)$/i, Nt = (n) => (e, ...t) => ({ _$litType$: n, strings: e, values: t }), m = Nt(1), q = /* @__PURE__ */ Symbol.for("lit-noChange"), _ = /* @__PURE__ */ Symbol.for("lit-nothing"), He = /* @__PURE__ */ new WeakMap(), I = B.createTreeWalker(B, 129);
function rt(n, e) {
  if (!xe(n) || !n.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return Ue !== void 0 ? Ue.createHTML(e) : e;
}
const Ot = (n, e) => {
  const t = n.length - 1, i = [];
  let r, s = e === 2 ? "<svg>" : e === 3 ? "<math>" : "", a = X;
  for (let o = 0; o < t; o++) {
    const c = n[o];
    let l, d, u = -1, h = 0;
    for (; h < c.length && (a.lastIndex = h, d = a.exec(c), d !== null); ) h = a.lastIndex, a === X ? d[1] === "!--" ? a = Ve : d[1] !== void 0 ? a = ze : d[2] !== void 0 ? (nt.test(d[2]) && (r = RegExp("</" + d[2], "g")), a = z) : d[3] !== void 0 && (a = z) : a === z ? d[0] === ">" ? (a = r ?? X, u = -1) : d[1] === void 0 ? u = -2 : (u = a.lastIndex - d[2].length, l = d[1], a = d[3] === void 0 ? z : d[3] === '"' ? je : Ie) : a === je || a === Ie ? a = z : a === Ve || a === ze ? a = X : (a = z, r = void 0);
    const w = a === z && n[o + 1].startsWith("/>") ? " " : "";
    s += a === X ? c + Mt : u >= 0 ? (i.push(l), c.slice(0, u) + tt + c.slice(u) + U + w) : c + U + (u === -2 ? o : w);
  }
  return [rt(n, s + (n[t] || "<?>") + (e === 2 ? "</svg>" : e === 3 ? "</math>" : "")), i];
};
class ne {
  constructor({ strings: e, _$litType$: t }, i) {
    let r;
    this.parts = [];
    let s = 0, a = 0;
    const o = e.length - 1, c = this.parts, [l, d] = Ot(e, t);
    if (this.el = ne.createElement(l, i), I.currentNode = this.el.content, t === 2 || t === 3) {
      const u = this.el.content.firstChild;
      u.replaceWith(...u.childNodes);
    }
    for (; (r = I.nextNode()) !== null && c.length < o; ) {
      if (r.nodeType === 1) {
        if (r.hasAttributes()) for (const u of r.getAttributeNames()) if (u.endsWith(tt)) {
          const h = d[a++], w = r.getAttribute(u).split(U), C = /([.?@])?(.*)/.exec(h);
          c.push({ type: 1, index: s, name: C[2], strings: w, ctor: C[1] === "." ? Rt : C[1] === "?" ? Ft : C[1] === "@" ? Ut : he }), r.removeAttribute(u);
        } else u.startsWith(U) && (c.push({ type: 6, index: s }), r.removeAttribute(u));
        if (nt.test(r.tagName)) {
          const u = r.textContent.split(U), h = u.length - 1;
          if (h > 0) {
            r.textContent = ue ? ue.emptyScript : "";
            for (let w = 0; w < h; w++) r.append(u[w], te()), I.nextNode(), c.push({ type: 2, index: ++s });
            r.append(u[h], te());
          }
        }
      } else if (r.nodeType === 8) if (r.data === it) c.push({ type: 2, index: s });
      else {
        let u = -1;
        for (; (u = r.data.indexOf(U, u + 1)) !== -1; ) c.push({ type: 7, index: s }), u += U.length - 1;
      }
      s++;
    }
  }
  static createElement(e, t) {
    const i = B.createElement("template");
    return i.innerHTML = e, i;
  }
}
function J(n, e, t = n, i) {
  if (e === q) return e;
  let r = i !== void 0 ? t._$Co?.[i] : t._$Cl;
  const s = ie(e) ? void 0 : e._$litDirective$;
  return r?.constructor !== s && (r?._$AO?.(!1), s === void 0 ? r = void 0 : (r = new s(n), r._$AT(n, t, i)), i !== void 0 ? (t._$Co ??= [])[i] = r : t._$Cl = r), r !== void 0 && (e = J(n, r._$AS(n, e.values), r, i)), e;
}
class Wt {
  constructor(e, t) {
    this._$AV = [], this._$AN = void 0, this._$AD = e, this._$AM = t;
  }
  get parentNode() {
    return this._$AM.parentNode;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  u(e) {
    const { el: { content: t }, parts: i } = this._$AD, r = (e?.creationScope ?? B).importNode(t, !0);
    I.currentNode = r;
    let s = I.nextNode(), a = 0, o = 0, c = i[0];
    for (; c !== void 0; ) {
      if (a === c.index) {
        let l;
        c.type === 2 ? l = new se(s, s.nextSibling, this, e) : c.type === 1 ? l = new c.ctor(s, c.name, c.strings, this, e) : c.type === 6 && (l = new Vt(s, this, e)), this._$AV.push(l), c = i[++o];
      }
      a !== c?.index && (s = I.nextNode(), a++);
    }
    return I.currentNode = B, r;
  }
  p(e) {
    let t = 0;
    for (const i of this._$AV) i !== void 0 && (i.strings !== void 0 ? (i._$AI(e, i, t), t += i.strings.length - 2) : i._$AI(e[t])), t++;
  }
}
class se {
  get _$AU() {
    return this._$AM?._$AU ?? this._$Cv;
  }
  constructor(e, t, i, r) {
    this.type = 2, this._$AH = _, this._$AN = void 0, this._$AA = e, this._$AB = t, this._$AM = i, this.options = r, this._$Cv = r?.isConnected ?? !0;
  }
  get parentNode() {
    let e = this._$AA.parentNode;
    const t = this._$AM;
    return t !== void 0 && e?.nodeType === 11 && (e = t.parentNode), e;
  }
  get startNode() {
    return this._$AA;
  }
  get endNode() {
    return this._$AB;
  }
  _$AI(e, t = this) {
    e = J(this, e, t), ie(e) ? e === _ || e == null || e === "" ? (this._$AH !== _ && this._$AR(), this._$AH = _) : e !== this._$AH && e !== q && this._(e) : e._$litType$ !== void 0 ? this.$(e) : e.nodeType !== void 0 ? this.T(e) : Pt(e) ? this.k(e) : this._(e);
  }
  O(e) {
    return this._$AA.parentNode.insertBefore(e, this._$AB);
  }
  T(e) {
    this._$AH !== e && (this._$AR(), this._$AH = this.O(e));
  }
  _(e) {
    this._$AH !== _ && ie(this._$AH) ? this._$AA.nextSibling.data = e : this.T(B.createTextNode(e)), this._$AH = e;
  }
  $(e) {
    const { values: t, _$litType$: i } = e, r = typeof i == "number" ? this._$AC(e) : (i.el === void 0 && (i.el = ne.createElement(rt(i.h, i.h[0]), this.options)), i);
    if (this._$AH?._$AD === r) this._$AH.p(t);
    else {
      const s = new Wt(r, this), a = s.u(this.options);
      s.p(t), this.T(a), this._$AH = s;
    }
  }
  _$AC(e) {
    let t = He.get(e.strings);
    return t === void 0 && He.set(e.strings, t = new ne(e)), t;
  }
  k(e) {
    xe(this._$AH) || (this._$AH = [], this._$AR());
    const t = this._$AH;
    let i, r = 0;
    for (const s of e) r === t.length ? t.push(i = new se(this.O(te()), this.O(te()), this, this.options)) : i = t[r], i._$AI(s), r++;
    r < t.length && (this._$AR(i && i._$AB.nextSibling, r), t.length = r);
  }
  _$AR(e = this._$AA.nextSibling, t) {
    for (this._$AP?.(!1, !0, t); e !== this._$AB; ) {
      const i = Fe(e).nextSibling;
      Fe(e).remove(), e = i;
    }
  }
  setConnected(e) {
    this._$AM === void 0 && (this._$Cv = e, this._$AP?.(e));
  }
}
class he {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(e, t, i, r, s) {
    this.type = 1, this._$AH = _, this._$AN = void 0, this.element = e, this.name = t, this._$AM = r, this.options = s, i.length > 2 || i[0] !== "" || i[1] !== "" ? (this._$AH = Array(i.length - 1).fill(new String()), this.strings = i) : this._$AH = _;
  }
  _$AI(e, t = this, i, r) {
    const s = this.strings;
    let a = !1;
    if (s === void 0) e = J(this, e, t, 0), a = !ie(e) || e !== this._$AH && e !== q, a && (this._$AH = e);
    else {
      const o = e;
      let c, l;
      for (e = s[0], c = 0; c < s.length - 1; c++) l = J(this, o[i + c], t, c), l === q && (l = this._$AH[c]), a ||= !ie(l) || l !== this._$AH[c], l === _ ? e = _ : e !== _ && (e += (l ?? "") + s[c + 1]), this._$AH[c] = l;
    }
    a && !r && this.j(e);
  }
  j(e) {
    e === _ ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, e ?? "");
  }
}
class Rt extends he {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(e) {
    this.element[this.name] = e === _ ? void 0 : e;
  }
}
class Ft extends he {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(e) {
    this.element.toggleAttribute(this.name, !!e && e !== _);
  }
}
class Ut extends he {
  constructor(e, t, i, r, s) {
    super(e, t, i, r, s), this.type = 5;
  }
  _$AI(e, t = this) {
    if ((e = J(this, e, t, 0) ?? _) === q) return;
    const i = this._$AH, r = e === _ && i !== _ || e.capture !== i.capture || e.once !== i.once || e.passive !== i.passive, s = e !== _ && (i === _ || r);
    r && this.element.removeEventListener(this.name, this, i), s && this.element.addEventListener(this.name, this, e), this._$AH = e;
  }
  handleEvent(e) {
    typeof this._$AH == "function" ? this._$AH.call(this.options?.host ?? this.element, e) : this._$AH.handleEvent(e);
  }
}
class Vt {
  constructor(e, t, i) {
    this.element = e, this.type = 6, this._$AN = void 0, this._$AM = t, this.options = i;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(e) {
    J(this, e);
  }
}
const zt = we.litHtmlPolyfillSupport;
zt?.(ne, se), (we.litHtmlVersions ??= []).push("3.3.3");
const It = (n, e, t) => {
  const i = t?.renderBefore ?? e;
  let r = i._$litPart$;
  if (r === void 0) {
    const s = t?.renderBefore ?? null;
    i._$litPart$ = r = new se(e.insertBefore(te(), s), s, void 0, t ?? {});
  }
  return r._$AI(n), r;
};
const ke = globalThis;
class L extends Y {
  constructor() {
    super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
  }
  createRenderRoot() {
    const e = super.createRenderRoot();
    return this.renderOptions.renderBefore ??= e.firstChild, e;
  }
  update(e) {
    const t = this.render();
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(e), this._$Do = It(t, this.renderRoot, this.renderOptions);
  }
  connectedCallback() {
    super.connectedCallback(), this._$Do?.setConnected(!0);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this._$Do?.setConnected(!1);
  }
  render() {
    return q;
  }
}
L._$litElement$ = !0, L.finalized = !0, ke.litElementHydrateSupport?.({ LitElement: L });
const jt = ke.litElementPolyfillSupport;
jt?.({ LitElement: L });
(ke.litElementVersions ??= []).push("4.2.2");
const Ht = {
  de: {
    title: "Amortisation der PV-Anlage",
    benefit: "Bisheriger Ertrag",
    annualReturn: "p.a. Ertrag",
    progress: "Amortisation",
    own: "Eigenverbrauch",
    regularOwn: "Regulärer Eigenverbrauch",
    export: "Einspeisung",
    individualConsumers: "Individuelle Verbraucher",
    priceTiers: "Strompreisstaffeln",
    priceTiersDescription: "Die Staffeln bewerten den Eigenverbrauch nach Abzug der individuellen Verbraucher seit dem Startdatum.",
    priceTiersDiscounted: "Die angezeigten Ersparnisse berücksichtigen die jährliche Abzinsung.",
    tierFrom: "Ab",
    tierUntil: "bis unter",
    tierUnlimited: "unbegrenzt",
    tierCurrent: "Aktuelle Staffel",
    individualConsumersExceedSelfConsumption: "Die individuellen Verbräuche überschreiten den gesamten PV-Eigenverbrauch. Prüfe Sensoren und Ausgangswerte.",
    expected: "Voraussichtlich amortisiert",
    remainingPayback: "Verbleibend ab heute",
    paybackDuration: "Dauer ab Startdatum",
    noProjection: "Eine Prognose benötigt einen positiven Ertrag.",
    noTierProjection: "Mit diesen Energiemengen und Preisen erfolgt keine Amortisation innerhalb der nächsten 50 Jahre.",
    unavailable: "Es liegen noch keine gültigen Energiewerte vor.",
    unsupportedUnit: "Erwartet wird Wh, kWh oder MWh",
    entityUnavailable: "nicht verfügbar",
    cached: "Letzter gültiger Datenstand",
    counterRegression: "Zählerstand ist niedriger als der zuletzt gültige Wert. Gespeicherter Wert wird weiter verwendet.",
    invalid: "Ungültige Konfiguration",
    warningTitle: "Warnung",
    scenariosTitle: "Amortisationsszenarien",
    scenariosOpen: "Amortisationsszenarien öffnen",
    scenarioLinear: "Nur linear",
    scenarioSeasonal: "Mit Saisonalität",
    scenarioDiscounted: "Mit Saisonalität und Abzinsung",
    discountRate: "Abzinsungssatz",
    defaultRate: "Standardwert",
    locationFallback: "Der Home-Assistant-Standort fehlt. Die saisonalen Szenarien verwenden deshalb die lineare Prognose.",
    close: "Schließen",
    relativeYear: "Jahr",
    relativeYears: "Jahren",
    relativeMonth: "Monat",
    relativeMonths: "Monaten",
    relativeDay: "Tag",
    relativeDays: "Tagen",
    relativeIn: "in",
    relativeAfter: "nach",
    relativeToday: "heute",
    relativeOnStartDate: "am Startdatum",
    relativeBeforeStartDate: "vor dem Startdatum",
    relativeOverdue: "überfällig"
  },
  en: {
    title: "Solar payback",
    benefit: "Benefit to date",
    annualReturn: "p.a. return",
    progress: "Payback",
    own: "Self-consumption",
    regularOwn: "Regular self-consumption",
    export: "Export",
    individualConsumers: "Individual consumers",
    priceTiers: "Electricity price tiers",
    priceTiersDescription: "Tiers value self-consumption after subtracting individual consumers, counted from the start date.",
    priceTiersDiscounted: "The displayed savings include annual discounting.",
    tierFrom: "From",
    tierUntil: "to below",
    tierUnlimited: "unlimited",
    tierCurrent: "Current tier",
    individualConsumersExceedSelfConsumption: "Individual consumption exceeds total PV self-consumption. Check the sensors and baselines.",
    expected: "Estimated payback",
    remainingPayback: "Remaining from today",
    paybackDuration: "Duration from start date",
    noProjection: "A positive benefit is required for a projection.",
    noTierProjection: "These energy quantities and prices do not reach payback within the next 50 years.",
    unavailable: "No valid energy values are available yet.",
    unsupportedUnit: "Expected Wh, kWh, or MWh",
    entityUnavailable: "unavailable",
    cached: "Last valid data",
    counterRegression: "Counter value is lower than the last valid value. The saved value remains in use.",
    invalid: "Invalid configuration",
    warningTitle: "Warning",
    scenariosTitle: "Payback scenarios",
    scenariosOpen: "Open payback scenarios",
    scenarioLinear: "Linear only",
    scenarioSeasonal: "With seasonality",
    scenarioDiscounted: "With seasonality and discounting",
    discountRate: "Discount rate",
    defaultRate: "default",
    locationFallback: "The Home Assistant location is unavailable. The seasonal scenarios therefore use the linear forecast.",
    close: "Close",
    relativeYear: "year",
    relativeYears: "years",
    relativeMonth: "month",
    relativeMonths: "months",
    relativeDay: "day",
    relativeDays: "days",
    relativeIn: "in",
    relativeAfter: "after",
    relativeToday: "today",
    relativeOnStartDate: "on the start date",
    relativeBeforeStartDate: "before the start date",
    relativeOverdue: "overdue"
  }
}, Bt = {
  de: {
    advanced_settings: "Erweiterte Einstellungen",
    advanced_settings_description: "Optionale Einstellungen für direkten Eigenverbrauch, Darstellung, Saisonalität und Abzinsung.",
    display_style: "Darstellung",
    display_style_full: "Vollständig",
    display_style_compact: "Kompakt",
    payback_date_format: "Format des Amortisationsdatums",
    payback_date_format_absolute: "Datum",
    payback_date_format_relative: "Zeitraum",
    payback_date_relative_reference: "Bezugspunkt für den Zeitraum",
    payback_date_relative_reference_now: "Ab heute",
    payback_date_relative_reference_start_date: "Ab Startdatum",
    start_date: "Startdatum",
    investment_cost: "Investitionskosten",
    electricity_price: "Strompreis pro kWh",
    electricity_pricing: "Strompreis berechnen",
    pricing_fixed: "Fester Preis",
    pricing_tiers: "Mengenstaffeln",
    pricing_description: "Die Mengen zählen seit dem Startdatum, nach Abzug der individuellen Verbraucher. Preise gelten nur für ihren Mengenabschnitt.",
    pricing_price_help: "Preise in Währung pro kWh eingeben. Beispiel: 0.16 entspricht 16 Cent bei EUR.",
    pricing_tier: "Staffel",
    pricing_from: "Ab insgesamt (kWh)",
    pricing_price: "Preis",
    pricing_unlimited: "Gilt unbegrenzt für alle weiteren kWh.",
    pricing_until_next: "Gilt bis zum Beginn der nächsten Staffel.",
    pricing_add: "Staffel hinzufügen",
    pricing_remove: "Staffel entfernen",
    pricing_error_mode: "Wähle einen festen Preis oder Mengenstaffeln.",
    pricing_error_tiers: "Lege mindestens eine vollständige Staffel an.",
    pricing_error_from_kwh: "Die erste Staffel beginnt bei 0 kWh. Jede weitere Grenze muss größer als die vorherige sein.",
    pricing_error_price: "Trage für jede Staffel einen Preis ab 0 ein. Beispiel: 0.16 entspricht 16 Cent bei EUR.",
    feed_in_tariff: "Einspeisevergütung pro kWh",
    self_consumption_entity: "Entität für Eigenverbrauch",
    export_energy_entity: "Entität für Einspeisung",
    production_energy_entity: "Entität für PV-Produktion",
    self_consumption_baseline: "Ausgangswert Eigenverbrauch (kWh)",
    production_energy_baseline: "Ausgangswert PV-Produktion (kWh)",
    export_energy_baseline: "Ausgangswert Einspeisung (kWh)",
    show_breakdown: "Aufschlüsselung anzeigen",
    show_energy_values: "Energiewerte anzeigen",
    show_money_values: "Geldwerte anzeigen",
    show_payback_date: "Amortisationsdatum anzeigen",
    show_progress: "Fortschritt anzeigen",
    show_contribution_segments: "Anteile im Fortschrittsbalken getrennt anzeigen",
    use_location_seasonality: "Saisonale Prognose vom Home-Assistant-Standort verwenden",
    annual_discount_rate: "Jährlicher Abzinsungssatz in Prozent",
    apply_annual_discount: "Jährliche Abzinsung anwenden",
    individual_consumers: "Individuelle Verbraucher",
    individual_consumers_description: "Jeder Sensor muss ausschließlich zugeordneten PV-Verbrauch enthalten. Netzstrom muss bereits herausgerechnet sein.",
    individual_consumer_add: "Verbraucher hinzufügen",
    individual_consumer_remove: "Verbraucher entfernen",
    individual_consumer_name: "Name",
    individual_consumer_entity: "PV-Energie-Entität",
    individual_consumer_value: "Wert pro kWh",
    individual_consumer_baseline: "Ausgangswert (kWh)"
  },
  en: {
    advanced_settings: "Advanced settings",
    advanced_settings_description: "Optional settings for direct self-consumption, display, seasonality, and discounting.",
    display_style: "Display style",
    display_style_full: "Full",
    display_style_compact: "Compact",
    payback_date_format: "Payback date format",
    payback_date_format_absolute: "Calendar date",
    payback_date_format_relative: "Duration",
    payback_date_relative_reference: "Duration reference point",
    payback_date_relative_reference_now: "From today",
    payback_date_relative_reference_start_date: "From start date",
    start_date: "Start date",
    investment_cost: "Investment cost",
    electricity_price: "Electricity price per kWh",
    electricity_pricing: "Electricity pricing",
    pricing_fixed: "Fixed price",
    pricing_tiers: "Quantity tiers",
    pricing_description: "Quantities accumulate from the start date, after subtracting individual consumers. Each price applies only within its tier.",
    pricing_price_help: "Enter prices in currency per kWh. Example: 0.16 means 16 cents with EUR.",
    pricing_tier: "Tier",
    pricing_from: "From cumulative (kWh)",
    pricing_price: "Price",
    pricing_unlimited: "Applies to all further kWh without a limit.",
    pricing_until_next: "Applies up to the start of the next tier.",
    pricing_add: "Add tier",
    pricing_remove: "Remove tier",
    pricing_error_mode: "Choose a fixed price or quantity tiers.",
    pricing_error_tiers: "Add at least one complete tier.",
    pricing_error_from_kwh: "The first tier starts at 0 kWh. Each following threshold must exceed the previous threshold.",
    pricing_error_price: "Enter a price of 0 or more for every tier. Example: 0.16 means 16 cents with EUR.",
    feed_in_tariff: "Feed-in tariff per kWh",
    self_consumption_entity: "Self-consumption energy entity",
    export_energy_entity: "Export energy entity",
    production_energy_entity: "PV production energy entity",
    self_consumption_baseline: "Self-consumption baseline (kWh)",
    production_energy_baseline: "PV production baseline (kWh)",
    export_energy_baseline: "Export baseline (kWh)",
    show_breakdown: "Show breakdown",
    show_energy_values: "Show energy values",
    show_money_values: "Show monetary values",
    show_payback_date: "Show payback date",
    show_progress: "Show progress",
    show_contribution_segments: "Show separate contribution segments in progress bar",
    use_location_seasonality: "Use seasonal forecast from the Home Assistant location",
    annual_discount_rate: "Annual discount rate in percent",
    apply_annual_discount: "Apply annual discounting",
    individual_consumers: "Individual consumers",
    individual_consumers_description: "Each sensor must contain only its assigned PV consumption. Grid energy must already be removed.",
    individual_consumer_add: "Add consumer",
    individual_consumer_remove: "Remove consumer",
    individual_consumer_name: "Name",
    individual_consumer_entity: "PV energy entity",
    individual_consumer_value: "Value per kWh",
    individual_consumer_baseline: "Baseline (kWh)"
  }
}, Kt = Qe`
  label {
    display: block;
    margin: 10px 0;
  }
  input,
  select {
    box-sizing: border-box;
    display: block;
    width: 100%;
    min-height: 44px;
    padding: 8px;
  }
  label:has(input[type="checkbox"]) {
    display: flex;
    min-height: 44px;
    align-items: center;
  }
  label:has(input[type="checkbox"]) input {
    display: inline;
    width: 20px;
    min-height: 20px;
    margin-inline-end: 8px;
  }
  .advanced-toggle {
    display: flex;
    width: 100%;
    min-height: 44px;
    align-items: center;
    justify-content: space-between;
    margin-top: 12px;
    padding: 8px 0;
    border: 0;
    background: transparent;
    color: var(--primary-color);
    font: inherit;
    font-weight: 600;
    cursor: pointer;
  }
  .advanced-toggle:focus-visible {
    outline: 2px solid var(--primary-color);
    outline-offset: 2px;
  }
  .advanced-settings {
    padding-top: 4px;
    border-top: 1px solid var(--divider-color);
  }
  .advanced-settings p {
    margin: 8px 0 12px;
    color: var(--secondary-text-color);
    font-size: 0.9em;
  }
  .individual-consumers {
    margin: 18px 0;
    padding-top: 12px;
    border-top: 1px solid var(--divider-color);
  }
  .individual-consumers h3 {
    margin: 0 0 6px;
    font-size: 1em;
  }
  .individual-consumers p,
  .electricity-pricing p {
    margin: 0 0 12px;
    color: var(--secondary-text-color);
    font-size: 0.9em;
  }
  .individual-consumers fieldset,
  .price-tier {
    min-width: 0;
    margin: 12px 0;
    padding: 8px 12px 12px;
    border: 1px solid var(--divider-color);
    border-radius: 8px;
  }
  .individual-consumers legend,
  .price-tier legend {
    padding: 0 4px;
    font-weight: 600;
  }
  .add-consumer,
  .remove-consumer,
  .add-tier,
  .remove-tier {
    min-height: 44px;
    padding: 8px 12px;
    border: 1px solid var(--primary-color);
    background: transparent;
    color: var(--primary-color);
    border-radius: 6px;
    font: inherit;
    cursor: pointer;
  }
  .remove-consumer,
  .remove-tier {
    border-color: var(--error-color, #db4437);
    color: var(--error-color, #db4437);
  }
  .add-tier:disabled {
    border-color: var(--disabled-text-color);
    color: var(--disabled-text-color);
    cursor: default;
  }
  .tier-fields {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 160px), 1fr));
    gap: 0 12px;
  }
  .tier-fields label {
    min-width: 0;
  }
  .tier-fields input[readonly] {
    color: var(--secondary-text-color);
    background: var(--secondary-background-color);
  }
  .tier-footer {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    color: var(--secondary-text-color);
    font-size: 0.9em;
  }
  .electricity-pricing .pricing-error {
    color: var(--error-color, #db4437);
  }
  .pricing-error:empty {
    display: none;
  }
  button:focus-visible {
    outline: 2px solid var(--primary-color);
    outline-offset: 2px;
  }
`, Yt = Qe`
  .scenario-trigger {
    padding: 0;
    border: 0;
    appearance: none;
    background: transparent;
    color: inherit;
    font: inherit;
    font-weight: inherit;
    border-radius: 4px;
    cursor: pointer;
  }
  .scenario-trigger:focus-visible {
    outline: 2px solid var(--primary-color);
    outline-offset: 4px;
  }
  :host {
    display: block;
  }
  .content {
    padding: 16px;
    color: var(--primary-text-color);
  }
  .content.compact {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    column-gap: 16px;
  }
  .compact .header {
    grid-row: 1;
    grid-column: 1 / -1;
  }
  .header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 1.1em;
    font-weight: 600;
  }
  .header-title {
    display: flex;
    align-items: center;
    gap: 10px;
    min-width: 0;
  }
  .header-meta {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .header-progress {
    color: var(--primary-color);
    font-size: 1.545em;
    white-space: nowrap;
  }
  ha-icon {
    color: var(--primary-color);
  }
  .warning-indicator {
    display: inline-flex;
    padding: 0;
    border: 0;
    background: transparent;
    color: var(--warning-color, #ff9800);
    cursor: pointer;
    font: inherit;
  }
  .warning-indicator ha-icon {
    color: inherit;
  }
  .warning-indicator:focus-visible {
    outline: 2px solid var(--warning-color, #ff9800);
    outline-offset: 3px;
    border-radius: 4px;
  }
  .benefit {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    margin: 22px 0 12px;
  }
  .benefit strong {
    font-size: 1.7em;
  }
  .compact .benefit {
    grid-row: 2;
    grid-column: 1;
    justify-content: flex-start;
    min-width: 0;
    margin: 16px 0 10px;
  }
  .compact .benefit strong {
    max-width: 100%;
    overflow: hidden;
    font-size: 1.15em;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .compact .benefit span,
  .compact .date span,
  .compact .breakdown span {
    display: none;
  }
  .date {
    display: flex;
    align-items: start;
    justify-content: space-between;
    gap: 12px;
    margin: 18px 0 6px;
  }
  .progress-trigger {
    position: relative;
    display: block;
    width: 100%;
    padding: 0;
    border: 0;
    appearance: none;
    background: transparent;
    color: inherit;
    font: inherit;
    cursor: help;
  }
  .progress-trigger:focus-visible {
    outline: none;
  }
  .bar {
    display: flex;
    width: 100%;
    height: 10px;
    background: var(--secondary-background-color);
    border-radius: 99px;
    overflow: hidden;
  }
  .compact .progress-trigger {
    grid-row: 3;
    grid-column: 1 / -1;
  }
  .progress-trigger:focus-visible .bar {
    outline: 2px solid var(--primary-color);
    outline-offset: 3px;
  }
  .bar > span {
    height: 100%;
    background: linear-gradient(
      90deg,
      var(--info-color, #03a9f4) 0%,
      var(--success-color, #4caf50) 100%
    );
    border-radius: inherit;
    transition: width 0.2s;
  }
  .bar.contribution-segments {
    display: flex;
  }
  .bar.contribution-segments > span {
    flex-shrink: 0;
    border-radius: 0;
  }
  .bar.contribution-segments .contribution-own {
    background: var(--info-color, #03a9f4);
    border-radius: 99px 0 0 99px;
  }
  .bar.contribution-segments .contribution-export {
    background: var(--success-color, #4caf50);
    border-radius: 0 99px 99px 0;
  }
  .contribution-percentages {
    display: flex;
    width: 100%;
    margin-top: 6px;
    font-size: 0.78em;
    font-weight: 600;
    line-height: 1;
  }
  .contribution-percentages > span {
    flex-shrink: 0;
    overflow: visible;
    text-align: center;
    white-space: nowrap;
  }
  .contribution-percentage-own {
    color: var(--info-color, #03a9f4);
  }
  .contribution-percentage-export {
    color: var(--success-color, #4caf50);
  }
  .progress-tooltip {
    position: absolute;
    z-index: 2;
    bottom: calc(100% + 10px);
    inset-inline-start: 50%;
    display: grid;
    width: max-content;
    max-width: min(320px, calc(100vw - 48px));
    gap: 6px;
    padding: 10px 12px;
    border: 1px solid var(--divider-color);
    background: var(--card-background-color, #fff);
    box-shadow: 0 3px 10px rgb(0 0 0 / 24%);
    border-radius: 8px;
    opacity: 0;
    pointer-events: none;
    text-align: start;
    transform: translateX(-50%) translateY(4px);
    transition:
      opacity 0.15s ease,
      transform 0.15s ease,
      visibility 0.15s ease;
    visibility: hidden;
  }
  .progress-tooltip::after {
    position: absolute;
    top: 100%;
    inset-inline-start: 50%;
    width: 8px;
    height: 8px;
    border-inline-end: 1px solid var(--divider-color);
    border-bottom: 1px solid var(--divider-color);
    background: var(--card-background-color, #fff);
    content: "";
    transform: translate(-50%, -50%) rotate(45deg);
  }
  .progress-trigger:hover .progress-tooltip,
  .progress-trigger:focus-visible .progress-tooltip,
  .progress-trigger.tooltip-open .progress-tooltip {
    opacity: 1;
    transform: translateX(-50%) translateY(0);
    visibility: visible;
  }
  .tooltip-row {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    gap: 18px;
    white-space: nowrap;
  }
  .tooltip-row.tooltip-own {
    color: var(--info-color, #03a9f4);
  }
  .tooltip-row.tooltip-export {
    color: var(--success-color, #4caf50);
  }
  .breakdown {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
    margin-top: 18px;
  }
  .compact .breakdown {
    grid-row: 4;
    grid-column: 1 / -1;
    margin-top: 12px;
  }
  .compact .breakdown b {
    display: block;
    overflow: hidden;
    font-size: 0.82em;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .breakdown div,
  .breakdown-action {
    display: grid;
    gap: 4px;
  }
  .breakdown span,
  .date span,
  .benefit span {
    color: var(--secondary-text-color);
  }
  .breakdown b {
    font-size: 0.92em;
  }
  .breakdown-action {
    padding: 0;
    border: 0;
    appearance: none;
    background: transparent;
    color: inherit;
    font: inherit;
    text-align: start;
  }
  .breakdown-action:not(:disabled) {
    cursor: pointer;
  }
  .breakdown-action:not(:disabled):focus-visible {
    outline: 2px solid var(--primary-color);
    outline-offset: 4px;
    border-radius: 4px;
  }
  .individual-consumers-link,
  .price-tiers-link {
    justify-self: start;
    padding: 0;
    border: 0;
    background: transparent;
    color: var(--primary-color);
    font: inherit;
    font-size: 0.78em;
    text-decoration: underline;
    text-underline-offset: 2px;
    cursor: pointer;
  }
  .individual-consumers-link:focus-visible,
  .price-tiers-link:focus-visible {
    outline: 2px solid var(--primary-color);
    outline-offset: 3px;
    border-radius: 2px;
  }
  .price-tiers-dialog {
    display: grid;
    gap: 12px;
    padding: 0;
    list-style: none;
  }
  .price-tier-row {
    padding: 12px;
    border: 1px solid var(--divider-color);
    border-radius: 8px;
    overflow-wrap: anywhere;
  }
  .current-tier {
    border-color: var(--primary-color);
  }
  .current-tier-label {
    display: block;
    margin-top: 4px;
    color: var(--primary-color);
    font-size: 0.85em;
  }
  .price-tier-values {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 4px 12px;
    margin-top: 8px;
  }
  .breakdown.contribution-segments .own,
  .breakdown.contribution-segments .own span,
  .breakdown.contribution-segments .own b {
    color: var(--info-color, #03a9f4);
  }
  .breakdown.contribution-segments .export,
  .breakdown.contribution-segments .export span,
  .breakdown.contribution-segments .export b {
    color: var(--success-color, #4caf50);
  }
  .date b,
  .date .scenario-trigger {
    text-align: end;
  }
  .compact .date {
    grid-row: 2;
    grid-column: 2;
    align-items: baseline;
    justify-content: flex-end;
    min-width: 0;
    margin: 16px 0 10px;
  }
  .compact .date b,
  .compact .date .scenario-trigger {
    max-width: 100%;
    overflow: hidden;
    font-size: 1.15em;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .status-only {
    min-height: 24px;
  }
  .warning-dialog-message {
    max-width: 520px;
    white-space: pre-wrap;
  }
  .individual-consumers-dialog {
    display: grid;
    min-width: min(420px, calc(100vw - 48px));
    gap: 2px;
    margin: 0;
    padding: 0 0 8px;
    list-style: none;
  }
  .individual-consumer-row {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 20px;
    min-height: 44px;
    padding: 10px 4px;
    border-bottom: 1px solid var(--divider-color);
    color: inherit;
  }
  .individual-consumer-row strong {
    white-space: nowrap;
  }
  ha-dialog.scenario-dialog-host {
    --mdc-dialog-min-width: min(1100px, calc(100vw - 48px));
    --mdc-dialog-max-width: min(1280px, calc(100vw - 48px));
  }
  .scenario-dialog {
    box-sizing: border-box;
    display: grid;
    width: 100%;
    max-width: none;
    gap: 12px;
    min-width: 0;
    padding-bottom: 8px;
  }
  .scenario {
    --scenario-color: var(--secondary-text-color, #727272);
    padding: 14px;
    border: 2px solid var(--scenario-color);
    background: var(--secondary-background-color);
    background: color-mix(in srgb, var(--scenario-color) 12%, var(--card-background-color, #fff));
    border-radius: 12px;
  }
  .scenario-seasonal {
    --scenario-color: var(--success-color, #4caf50);
  }
  .scenario-discounted {
    --scenario-color: var(--info-color, #03a9f4);
  }
  .scenario-heading {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 10px;
  }
  .scenario-heading ha-icon {
    color: var(--scenario-color);
  }
  .scenario h3 {
    margin: 0;
    font-size: 1em;
  }
  .scenario-rate,
  .scenario-values span {
    color: var(--secondary-text-color);
  }
  .scenario-warning {
    display: flex;
    justify-content: flex-end;
  }
  .scenario-rate {
    margin: -4px 0 10px;
    font-size: 0.88em;
  }
  .scenario-values {
    display: grid;
    grid-template-columns: minmax(100px, 0.8fr) repeat(3, minmax(120px, 1fr));
    column-gap: 12px;
    row-gap: 4px;
    align-content: start;
  }
  .scenario-values div {
    display: grid;
    min-width: 0;
    grid-row: span 3;
    grid-template-rows: subgrid;
    align-content: start;
    align-items: start;
  }
  .scenario-values span {
    font-size: 0.88em;
    line-height: 1.25;
  }
  .scenario-values strong {
    overflow-wrap: anywhere;
  }
  .scenario-values strong {
    text-align: end;
  }
  .scenario-values .scenario-annual-return {
    justify-self: end;
    font-size: 0.78em;
    text-align: end;
  }
  @media (max-width: 520px) {
    ha-dialog.scenario-dialog-host {
      --mdc-dialog-min-width: calc(100vw - 24px);
      --mdc-dialog-max-width: calc(100vw - 24px);
    }
    .scenario-dialog {
      width: auto;
      min-width: 0;
    }
    .scenario-values {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }
  @media (max-width: 360px) {
    .breakdown {
      grid-template-columns: 1fr;
    }
    .date,
    .benefit {
      align-items: start;
      flex-direction: column;
      gap: 4px;
    }
    .date b,
    .date .scenario-trigger {
      text-align: start;
    }
    .content.compact .breakdown {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
    .content.compact .date,
    .content.compact .benefit {
      align-items: baseline;
      flex-direction: row;
      gap: 0;
    }
    .content.compact .date b,
    .content.compact .date .scenario-trigger {
      text-align: end;
    }
    .scenario-values {
      grid-template-columns: 1fr;
    }
    .scenario-values strong {
      text-align: start;
    }
    .scenario-values .scenario-annual-return {
      justify-self: start;
      text-align: start;
    }
  }
`, Be = 180 * 1e3, Ke = new de(), Ye = new de();
function fe(n, e) {
  const t = JSON.stringify([n, e]);
  let i = Ke.get(t);
  return i || (i = new Intl.NumberFormat(n, e), Ke.set(t, i)), i;
}
function Le(n, e) {
  const t = JSON.stringify([n, e]);
  let i = Ye.get(t);
  return i || (i = new Intl.DateTimeFormat(n, e), Ye.set(t, i)), i;
}
class Lt extends L {
  static properties = {
    hass: { attribute: !1 },
    _config: { state: !0 },
    _scenarioDialogOpen: { state: !0 },
    _individualConsumersDialogOpen: { state: !0 },
    _priceTiersDialogOpen: { state: !0 },
    _contributionTooltipOpen: { state: !0 },
    _warningDialogMessage: { state: !0 }
  };
  constructor() {
    super(), this._scenarioDialogOpen = !1, this._individualConsumersDialogOpen = !1, this._priceTiersDialogOpen = !1, this._contributionTooltipOpen = !1;
  }
  static getStubConfig() {
    return {
      type: "custom:pv-payback-card",
      display_style: "full",
      payback_date_format: "absolute",
      payback_date_relative_reference: "now",
      show_breakdown: !0,
      show_energy_values: !0,
      show_money_values: !0,
      show_payback_date: !0,
      show_progress: !0,
      show_contribution_segments: !1,
      use_location_seasonality: !1,
      annual_discount_rate: 0,
      apply_annual_discount: !1
    };
  }
  static getConfigElement() {
    return document.createElement("pv-payback-card-editor");
  }
  setConfig(e) {
    bt(e), this._comparisonDiscountRate = e.annual_discount_rate ?? 3, this._comparisonUsesDefaultRate = e.annual_discount_rate === void 0, this._config = st(e), this._contributionTooltipOpen = !1, this._individualConsumersDialogOpen = !1, this._priceTiersDialogOpen = !1, this._historicalStatistics = void 0, this._historicalStatisticsKey = void 0, this._historyRecoveryKey = void 0, this._calculationCache = void 0, this._scenarioCalculationCache = void 0, this.resetWarningDelay();
  }
  _historicalStatistics;
  _historicalStatisticsKey;
  _historyRecoveryKey;
  _calculationCache;
  _scenarioCalculationCache;
  _comparisonDiscountRate = 3;
  _comparisonUsesDefaultRate = !0;
  _warningStartedAt = /* @__PURE__ */ new Map();
  _warningTimer;
  _pendingEnergyCacheWrites = /* @__PURE__ */ new Map();
  disconnectedCallback() {
    super.disconnectedCallback(), this.resetWarningDelay();
  }
  shouldUpdate(e) {
    if ([...e.keys()].some((a) => a !== "hass") || !e.has("hass")) return !0;
    const t = e.get("hass"), i = this.hass, r = this._config;
    return !r || !t || !i || t.locale?.language !== i.locale?.language || t.config?.currency !== i.config?.currency || t.config?.latitude !== i.config?.latitude || t.config?.longitude !== i.config?.longitude ? !0 : [
      r.self_consumption_entity ?? r.production_energy_entity,
      r.export_energy_entity,
      ...(r.individual_consumers ?? []).map((a) => a.entity)
    ].filter((a) => !!a).some((a) => {
      const o = t.states[a], c = i.states[a];
      return o?.state !== c?.state || o?.last_updated !== c?.last_updated || o?.attributes?.unit_of_measurement !== c?.attributes?.unit_of_measurement;
    });
  }
  resetWarningDelay() {
    this._warningStartedAt.clear(), this._warningTimer !== void 0 && clearTimeout(this._warningTimer), this._warningTimer = void 0;
  }
  persistentWarningReadings(e) {
    const t = Date.now(), i = e.filter(
      (o) => o.issueKey !== void 0
    ), r = new Set(i.map((o) => o.issueKey));
    for (const o of this._warningStartedAt.keys())
      r.has(o) || this._warningStartedAt.delete(o);
    for (const o of i)
      this._warningStartedAt.has(o.issueKey) || this._warningStartedAt.set(o.issueKey, t);
    const s = i.filter(
      (o) => t - this._warningStartedAt.get(o.issueKey) >= Be
    ), a = i.map((o) => Be - (t - this._warningStartedAt.get(o.issueKey))).filter((o) => o > 0);
    return this._warningTimer !== void 0 && clearTimeout(this._warningTimer), this._warningTimer = void 0, a.length > 0 && (this._warningTimer = setTimeout(
      () => {
        this._warningTimer = void 0, this.requestUpdate();
      },
      Math.min(...a)
    )), s;
  }
  updated() {
    this.flushPendingEnergyCacheWrites();
    const e = this._config;
    if (!(!e || !this.hass?.callWS)) {
      if (ee(e) && (e.annual_discount_rate ?? 0) > 0) {
        const t = E(/* @__PURE__ */ new Date());
        t.setDate(t.getDate() - 1);
        const i = qe(e, H(t));
        this._historicalStatisticsKey !== i && (this._historicalStatisticsKey = i, dt(this.hass, e)?.then((r) => {
          r && this._historicalStatisticsKey === i && (this._historicalStatistics = r, this.requestUpdate());
        }));
      }
      this.recoverMissingEnergyFromHistory(e);
    }
  }
  flushPendingEnergyCacheWrites() {
    for (const [e, t] of this._pendingEnergyCacheWrites)
      try {
        localStorage.setItem(e, JSON.stringify(t));
      } catch {
      }
    this._pendingEnergyCacheWrites.clear();
  }
  recoverMissingEnergyFromHistory(e) {
    if (!this.hass?.callWS) return;
    const t = [
      e.self_consumption_entity ?? e.production_energy_entity,
      e.export_energy_entity,
      ...(e.individual_consumers ?? []).map((s) => s.entity)
    ].filter((s) => !!s), i = {};
    for (const s of t) {
      const a = this.hass.states[s], o = a?.attributes?.unit_of_measurement;
      if (!Z(o)) continue;
      const c = Number(a.state), l = ye(c, o), d = Pe(localStorage, G(e, s));
      l === void 0 && d === void 0 && (i[s] = o);
    }
    const r = JSON.stringify(
      Object.keys(i).sort().map((s) => G(e, s))
    );
    Object.keys(i).length === 0 || this._historyRecoveryKey === r || (this._historyRecoveryKey = r, gt(this.hass, i)?.then((s) => {
      if (this._historyRecoveryKey === r) {
        for (const [a, o] of Object.entries(s))
          try {
            localStorage.setItem(G(e, a), JSON.stringify(o));
          } catch {
          }
        Object.keys(s).length > 0 && this.requestUpdate();
      }
    }));
  }
  getCardSize() {
    const e = this._config;
    if (!e) return 1;
    const t = Number(e.show_progress) + Number(e.show_breakdown && (e.show_energy_values || e.show_money_values)) + Number(e.show_payback_date), i = Number(e.show_progress && e.show_contribution_segments);
    return e.display_style === "compact" ? (t > 1 ? 2 : 1) + i : Math.max(1, 1 + t + i);
  }
  getGridOptions() {
    const e = this._config?.display_style === "compact";
    return {
      columns: e ? 6 : 12,
      rows: this.getCardSize(),
      min_columns: e ? 6 : 9,
      min_rows: 1
    };
  }
  readEnergy(e, t, i) {
    const r = this.hass?.states[t], s = r ? Number(r.state) : Number.NaN, a = ye(s, r?.attributes?.unit_of_measurement), o = Pe(localStorage, G(e, t)), c = yt(a, o), l = r?.attributes?.unit_of_measurement, d = r && !Z(l) ? i.unsupportedUnit : i.entityUnavailable;
    if (c.value !== void 0) {
      if (!c.cached) {
        const u = {
          value: c.value,
          timestamp: r?.last_updated ?? (/* @__PURE__ */ new Date()).toISOString()
        };
        (o?.value !== u.value || o.timestamp !== u.timestamp) && this._pendingEnergyCacheWrites.set(G(e, t), u);
      }
      return {
        value: c.value,
        cached: c.cached,
        timestamp: c.cached ? o?.timestamp : r?.last_updated,
        warning: c.regression ? `${t}: ${i.counterRegression}` : c.cached ? `${t}: ${d}` : void 0,
        issueKey: c.cached ? `${t}:${c.regression ? "regression" : "unavailable"}` : void 0
      };
    }
    return {
      cached: !1,
      issueKey: `${t}:${r && !Z(l) ? "unsupported-unit" : "unavailable"}`,
      warning: r && !Z(l) ? `${t}: ${i.unsupportedUnit}` : `${t}: ${i.entityUnavailable}`
    };
  }
  text() {
    return Ht[(this._config?.locale ?? this.hass?.locale?.language ?? navigator.language).startsWith("de") ? "de" : "en"];
  }
  formatMoney(e, t = 0) {
    return fe(this._config?.locale ?? this.hass?.locale?.language, {
      style: "currency",
      currency: this._config?.currency ?? this.hass?.config?.currency ?? "EUR",
      maximumFractionDigits: t
    }).format(e);
  }
  formatEnergy(e, t = 0) {
    return fe(this._config?.locale ?? this.hass?.locale?.language, {
      maximumFractionDigits: t
    }).format(e) + " kWh";
  }
  formatDate(e) {
    return e ? Le(this._config?.locale ?? this.hass?.locale?.language, {
      dateStyle: "medium"
    }).format(e) : "—";
  }
  formatRelativePaybackDate(e, t, i) {
    if (!e) return "—";
    const r = this.text(), s = E(e), a = E(t);
    if (s.getTime() < a.getTime())
      return i ? r.relativeBeforeStartDate : r.relativeOverdue;
    if (s.getTime() === a.getTime())
      return i ? r.relativeOnStartDate : r.relativeToday;
    const { years: o, months: c, days: l } = ct(a, s), d = [];
    return o && d.push(`${o} ${o === 1 ? r.relativeYear : r.relativeYears}`), c && d.push(`${c} ${c === 1 ? r.relativeMonth : r.relativeMonths}`), l && d.push(`${l} ${l === 1 ? r.relativeDay : r.relativeDays}`), `${i ? r.relativeAfter : r.relativeIn} ${d.join(", ")}`;
  }
  formatPaybackDate(e, t) {
    if (this._config?.payback_date_format !== "relative") return this.formatDate(e);
    const i = this._config.payback_date_relative_reference === "start_date", r = i ? /* @__PURE__ */ new Date(`${this._config.start_date}T00:00:00`) : t;
    return this.formatRelativePaybackDate(e, r, i);
  }
  formatPercentage(e) {
    return fe(this._config?.locale ?? this.hass?.locale?.language, {
      style: "percent",
      maximumFractionDigits: 2
    }).format(e / 100);
  }
  openScenarioDialog() {
    this._scenarioDialogOpen = !0;
  }
  closeScenarioDialog() {
    this._scenarioDialogOpen = !1;
  }
  openIndividualConsumersDialog() {
    this._individualConsumersDialogOpen = !0;
  }
  closeIndividualConsumersDialog() {
    this._individualConsumersDialogOpen = !1;
  }
  renderIndividualConsumersDialog(e) {
    const t = this.text();
    return m`<ha-dialog
      .open=${this._individualConsumersDialogOpen}
      .heading=${t.individualConsumers}
      @closed=${this.closeIndividualConsumersDialog}
    >
      <ul class="individual-consumers-dialog">
        ${e.individualConsumers.map(
      (i) => m`<li class="individual-consumer-row">
              <span>${i.name}</span>
              <strong
                >${this.formatEnergy(i.energy)} · ${this.formatMoney(i.value)}</strong
              >
            </li>`
    )}
      </ul>
      <ha-button slot="primaryAction" @click=${this.closeIndividualConsumersDialog}
        >${t.close}</ha-button
      >
    </ha-dialog>`;
  }
  openPriceTiersDialog() {
    this._priceTiersDialogOpen = !0;
  }
  closePriceTiersDialog() {
    this._priceTiersDialogOpen = !1;
  }
  renderPriceTiersDialog(e) {
    const t = this.text(), i = ee(this._config) && (this._config?.annual_discount_rate ?? 0) > 0;
    return m`<ha-dialog
      .open=${this._priceTiersDialogOpen}
      .heading=${t.priceTiers}
      @closed=${this.closePriceTiersDialog}
    >
      <p>${t.priceTiersDescription}</p>
      <p>
        ${t.regularOwn}:
        <strong>${this.formatEnergy(e.regularSelfConsumption, 3)}</strong>
      </p>
      ${i ? m`<p>${t.priceTiersDiscounted}</p>` : _}
      <ul class="price-tiers-dialog">
        ${(e.electricityPriceTiers ?? []).map((r) => {
      const s = e.regularSelfConsumption >= r.from_kwh && (r.to_kwh === void 0 || e.regularSelfConsumption < r.to_kwh);
      return m`<li class="price-tier-row ${s ? "current-tier" : ""}">
            <div>
              ${t.tierFrom} ${this.formatEnergy(r.from_kwh, 20)}
              ${r.to_kwh === void 0 ? m` · ${t.tierUnlimited}` : m`${t.tierUntil} ${this.formatEnergy(r.to_kwh, 20)}`}
              ${s ? m`<span class="current-tier-label">${t.tierCurrent}</span>` : _}
            </div>
            <div class="price-tier-values">
              <span
                >${this.formatEnergy(r.energy, 3)} · ${this.formatMoney(r.price, 4)}/kWh</span
              >
              <strong>${this.formatMoney(r.value, 2)}</strong>
            </div>
          </li>`;
    })}
      </ul>
      <ha-button slot="primaryAction" @click=${this.closePriceTiersDialog}>${t.close}</ha-button>
    </ha-dialog>`;
  }
  toggleContributionTooltip() {
    this._contributionTooltipOpen = !this._contributionTooltipOpen;
  }
  closeContributionTooltip() {
    this._contributionTooltipOpen = !1;
  }
  handleContributionTooltipKeydown(e) {
    e.key === "Escape" && (this.closeContributionTooltip(), e.currentTarget.blur());
  }
  renderScenarioDialog(e, t, i) {
    const r = this.text(), s = [
      {
        name: r.scenarioLinear,
        scenario: e.linear,
        icon: "mdi:chart-line",
        className: "scenario-linear"
      },
      {
        name: r.scenarioSeasonal,
        scenario: e.seasonal,
        icon: "mdi:weather-sunny",
        className: "scenario-seasonal"
      },
      {
        name: r.scenarioDiscounted,
        scenario: e.discounted,
        icon: "mdi:percent-circle-outline",
        className: "scenario-discounted"
      }
    ], a = [
      t ? void 0 : r.locationFallback,
      s.some(({ scenario: o }) => !o.paybackDate) ? r.noProjection : void 0
    ].filter((o) => o !== void 0);
    return m`<ha-dialog
      class="scenario-dialog-host"
      .open=${this._scenarioDialogOpen}
      .heading=${r.scenariosTitle}
      @closed=${this.closeScenarioDialog}
    >
      <div class="scenario-dialog">
        ${a.length > 0 ? m`<div class="scenario-warning">
                ${this.renderWarningIndicator(a.join(`
`))}
              </div>` : _}
        ${s.map(
      ({ name: o, scenario: c, icon: l, className: d }, u) => m`<section class=${`scenario ${d}`}>
              <div class="scenario-heading">
                <ha-icon .icon=${l}></ha-icon>
                <h3>${o}</h3>
              </div>
              ${u === 2 ? m`<div class="scenario-rate">
                      ${r.discountRate}: ${this.formatPercentage(this._comparisonDiscountRate)}
                      ${this._comparisonUsesDefaultRate ? m`(${r.defaultRate})` : _}
                    </div>` : _}
              <div class="scenario-values">
                <div class="scenario-benefit">
                  <span>${r.benefit}</span><strong>${this.formatMoney(c.benefit, 2)}</strong
                  ><span class="scenario-annual-return"
                    >${c.annualReturn === void 0 ? "—" : this.formatPercentage(c.annualReturn)}
                    ${r.annualReturn}</span
                  >
                </div>
                <div class="scenario-payback-date">
                  <span>${r.expected}</span
                  ><strong>${this.formatDate(c.paybackDate)}</strong>
                </div>
                <div class="scenario-payback-remaining">
                  <span>${r.remainingPayback}</span
                  ><strong
                    >${this.formatRelativePaybackDate(c.paybackDate, i, !1)}</strong
                  >
                </div>
                <div class="scenario-payback-duration">
                  <span>${r.paybackDuration}</span
                  ><strong
                    >${this.formatRelativePaybackDate(
        c.paybackDate,
        /* @__PURE__ */ new Date(`${this._config.start_date}T00:00:00`),
        !0
      )}</strong
                  >
                </div>
              </div>
            </section>`
    )}
      </div>
      <ha-button slot="primaryAction" @click=${this.closeScenarioDialog}>${r.close}</ha-button>
    </ha-dialog>`;
  }
  renderWarningIndicator(e) {
    return m`<button
      class="warning-indicator"
      type="button"
      aria-label=${e}
      title=${e}
      @click=${() => {
      this._warningDialogMessage = e;
    }}
    >
      <ha-icon icon="mdi:alert"></ha-icon>
    </button>`;
  }
  closeWarningDialog() {
    this._warningDialogMessage = void 0;
  }
  renderWarningDialog() {
    if (!this._warningDialogMessage) return _;
    const e = this.text();
    return m`<ha-dialog
      .open=${!0}
      .heading=${e.warningTitle}
      @closed=${this.closeWarningDialog}
    >
      <div class="warning-dialog-message">${this._warningDialogMessage}</div>
      <ha-button slot="primaryAction" @click=${this.closeWarningDialog}>${e.close}</ha-button>
    </ha-dialog>`;
  }
  renderStatusCard(e) {
    const t = this._config, i = this.text();
    return m`<ha-card>
        <div class="content status-only">
          <div class="header">
            <div class="header-title">
              <ha-icon .icon=${t.icon ?? "mdi:solar-power-variant"}></ha-icon
              ><span>${Te(t.name, i.title)}</span>
            </div>
            <div class="header-meta">
              ${e ? this.renderWarningIndicator(e) : _}
            </div>
          </div>
        </div>
      </ha-card>
      ${this.renderWarningDialog()}`;
  }
  openMoreInfo(e) {
    this.dispatchEvent(
      new CustomEvent("hass-more-info", {
        detail: { entityId: e },
        bubbles: !0,
        composed: !0
      })
    );
  }
  render() {
    const e = this._config;
    if (!e) return _;
    const t = this.text(), i = vt(e);
    if (i) {
      const y = this.persistentWarningReadings([
        {
          cached: !1,
          issueKey: `configuration:${i}`,
          warning: `${t.invalid}: ${i}`
        }
      ]);
      return this.renderStatusCard(y[0]?.warning);
    }
    const r = e.self_consumption_entity ? this.readEnergy(e, e.self_consumption_entity, t) : void 0, s = !r && e.production_energy_entity ? this.readEnergy(e, e.production_energy_entity, t) : void 0, a = this.readEnergy(e, e.export_energy_entity, t), o = (e.individual_consumers ?? []).map((y) => ({
      consumer: y,
      reading: this.readEnergy(e, y.entity, t)
    })), c = [
      r,
      s,
      a,
      ...o.map(({ reading: y }) => y)
    ].filter((y) => !!y);
    let l = this.persistentWarningReadings(c);
    const d = r?.value, u = s?.value, h = a.value;
    if (h === void 0 || r !== void 0 && d === void 0 || s !== void 0 && u === void 0 || o.some(({ reading: y }) => y.value === void 0)) {
      const y = l.length > 0 ? `${t.unavailable}${l.filter((F) => F.warning).map((F) => ` ${F.warning}`).join("")}` : void 0;
      return this.renderStatusCard(y);
    }
    const w = d ?? u, C = Object.fromEntries(
      o.map(({ consumer: y, reading: F }) => [y.entity, F.value])
    ), b = /* @__PURE__ */ new Date(), g = {
      latitude: this.hass?.config?.latitude,
      longitude: this.hass?.config?.longitude
    }, $ = this._historicalStatistics ? `loaded:${this._historicalStatisticsKey ?? ""}` : `approximation:${this._historicalStatisticsKey ?? ""}`, x = JSON.stringify([
      e,
      w,
      h,
      C,
      H(b),
      g,
      $
    ]);
    this._calculationCache?.key !== x && (this._calculationCache = {
      key: x,
      calculation: oe(
        e,
        w,
        h,
        b,
        g,
        Me(e, this._historicalStatistics),
        C
      )
    });
    const p = this._calculationCache.calculation, M = e.show_payback_date && !p.paybackDate ? {
      cached: !1,
      issueKey: "projection:no-positive-benefit",
      warning: e.electricity_pricing?.mode === "tiers" ? t.noTierProjection : t.noProjection
    } : void 0;
    l = this.persistentWarningReadings([
      ...c,
      ...M ? [M] : []
    ]);
    let D;
    if (this._scenarioDialogOpen) {
      const y = `${x}:${this._comparisonDiscountRate}`;
      this._scenarioCalculationCache?.key !== y && (this._scenarioCalculationCache = {
        key: y,
        scenarios: _t(
          e,
          w,
          h,
          b,
          g,
          Me(e, this._historicalStatistics),
          this._comparisonDiscountRate,
          C
        )
      }), D = this._scenarioCalculationCache.scenarios;
    }
    const v = l.filter(
      (y) => y.issueKey !== "projection:no-positive-benefit"
    ), k = v.map((y) => y.timestamp).filter(Boolean).sort().at(0), P = v.length > 0 ? `${t.cached}${k ? `: ${Le(e.locale ?? this.hass?.locale?.language, {
      dateStyle: "short",
      timeStyle: "short"
    }).format(new Date(k))}` : ""}${v.filter((y) => y.warning).map((y) => ` ${y.warning}`).join("")}` : void 0, S = l.some(
      (y) => y.issueKey === "projection:no-positive-benefit"
    ) ? e.electricity_pricing?.mode === "tiers" ? t.noTierProjection : t.noProjection : void 0, f = p.individualConsumptionExceedsTotal ? t.individualConsumersExceedSelfConsumption : void 0, A = [P, f, S].filter((y) => !!y).join(`
`), W = Math.min(
      100,
      Math.max(0, p.ownValue / e.investment_cost * 100)
    ), R = Math.min(
      Math.max(0, 100 - W),
      Math.max(0, p.exportValue / e.investment_cost * 100)
    ), T = p.benefit > 0 ? p.ownValue / p.benefit * 100 : 0, N = p.benefit > 0 ? p.exportValue / p.benefit * 100 : 0, O = e.display_style === "compact";
    return m`<ha-card>
        <div class=${`content ${O ? "compact" : "full"}`}>
          <div class="header">
            <div class="header-title">
              <ha-icon .icon=${e.icon ?? "mdi:solar-power-variant"}></ha-icon
              ><span>${Te(e.name, t.title)}</span>
            </div>
            <div class="header-meta">
              ${A ? this.renderWarningIndicator(A) : _}
              ${e.show_progress ? m`<span class="header-progress">${p.progress.toFixed(1)}%</span>` : _}
            </div>
          </div>
          <div class="benefit" title=${O ? t.benefit : _}>
            <span>${t.benefit}</span
            ><button
              type="button"
              class="scenario-trigger"
              aria-label=${`${t.scenariosOpen}: ${t.benefit}`}
              @click=${this.openScenarioDialog}
            >
              ${this.formatMoney(p.benefit)}
            </button>
          </div>
          ${e.show_progress ? m`<button
                  class=${`progress-trigger ${this._contributionTooltipOpen ? "tooltip-open" : ""}`}
                  type="button"
                  aria-label=${`${t.progress}: ${this.formatPercentage(p.progress)}`}
                  aria-describedby="contribution-tooltip"
                  @click=${this.toggleContributionTooltip}
                  @blur=${this.closeContributionTooltip}
                  @keydown=${this.handleContributionTooltipKeydown}
                >
                  <span
                    class="bar ${e.show_contribution_segments ? "contribution-segments" : ""}"
                    role="progressbar"
                    aria-label=${t.progress}
                    aria-valuemin="0"
                    aria-valuemax="100"
                    aria-valuenow=${p.progress}
                  >
                    ${e.show_contribution_segments ? m`<span
                              class="contribution-own"
                              style=${`width:${W}%`}
                            ></span>
                            <span
                              class="contribution-export"
                              style=${`width:${R}%`}
                            ></span>` : m`<span style=${`width:${p.progress}%`}></span>`}
                  </span>
                  ${e.show_contribution_segments ? m`<span class="contribution-percentages" aria-hidden="true">
                          <span
                            class="contribution-percentage-own"
                            style=${`width:${W}%`}
                            >${this.formatPercentage(T)}</span
                          >
                          <span
                            class="contribution-percentage-export"
                            style=${`width:${R}%`}
                            >${this.formatPercentage(N)}</span
                          >
                        </span>` : _}
                  <span id="contribution-tooltip" class="progress-tooltip" role="tooltip">
                    <span class="tooltip-row tooltip-own">
                      <span>${t.own}</span>
                      <strong
                        >${this.formatPercentage(T)} ·
                        ${this.formatMoney(p.ownValue)}</strong
                      >
                    </span>
                    <span class="tooltip-row tooltip-export">
                      <span>${t.export}</span>
                      <strong
                        >${this.formatPercentage(N)} ·
                        ${this.formatMoney(p.exportValue)}</strong
                      >
                    </span>
                  </span>
                </button>` : _}
          ${e.show_breakdown && (e.show_energy_values || e.show_money_values) ? m`<div
                  class="breakdown ${e.show_contribution_segments ? "contribution-segments" : ""}"
                >
                  <div class="breakdown-group">
                    <button
                      class="own breakdown-action"
                      type="button"
                      ?disabled=${!e.self_consumption_entity}
                      aria-label=${t.own}
                      title=${O ? t.own : _}
                      @click=${() => e.self_consumption_entity && this.openMoreInfo(e.self_consumption_entity)}
                    >
                      <span>${t.own}</span
                      ><b
                        >${e.show_energy_values && e.show_money_values ? `${this.formatEnergy(p.selfConsumption)} · ${this.formatMoney(p.ownValue)}` : e.show_energy_values ? this.formatEnergy(p.selfConsumption) : this.formatMoney(p.ownValue)}</b
                      >
                    </button>
                    ${p.electricityPriceTiers ? m`<button
                            class="price-tiers-link"
                            type="button"
                            @click=${this.openPriceTiersDialog}
                          >
                            ${t.priceTiers}
                          </button>` : _}
                    ${p.individualConsumers.length > 0 ? m`<button
                            class="individual-consumers-link"
                            type="button"
                            @click=${this.openIndividualConsumersDialog}
                          >
                            ${t.individualConsumers}
                          </button>` : _}
                  </div>
                  <button
                    class="export breakdown-action"
                    type="button"
                    aria-label=${t.export}
                    title=${O ? t.export : _}
                    @click=${() => this.openMoreInfo(e.export_energy_entity)}
                  >
                    <span>${t.export}</span
                    ><b
                      >${e.show_energy_values && e.show_money_values ? `${this.formatEnergy(p.exported)} · ${this.formatMoney(p.exportValue)}` : e.show_energy_values ? this.formatEnergy(p.exported) : this.formatMoney(p.exportValue)}</b
                    >
                  </button>
                </div>` : _}
          ${e.show_payback_date ? m`<div class="date" title=${O ? t.expected : _}>
                  <span>${t.expected}</span
                  ><button
                    type="button"
                    class="scenario-trigger"
                    aria-label=${`${t.scenariosOpen}: ${t.expected}`}
                    @click=${this.openScenarioDialog}
                  >
                    ${this.formatPaybackDate(p.paybackDate, b)}
                  </button>
                </div>` : _}
        </div>
      </ha-card>
      ${this._scenarioDialogOpen && D ? this.renderScenarioDialog(
      D,
      re(g.latitude, g.longitude),
      b
    ) : _}
      ${this._individualConsumersDialogOpen && p.individualConsumers.length > 0 ? this.renderIndividualConsumersDialog(p) : _}
      ${this._priceTiersDialogOpen && p.electricityPriceTiers ? this.renderPriceTiersDialog(p) : _}
      ${this.renderWarningDialog()}`;
  }
  static styles = Yt;
}
customElements.define("pv-payback-card", Lt);
window.customCards = window.customCards || [];
window.customCards.push({
  type: "pv-payback-card",
  name: "Solar Payback Card",
  description: "Displays solar financial payback from cumulative energy sensors."
});
class qt extends L {
  static properties = {
    hass: { attribute: !1 },
    _config: { state: !0 },
    _advancedOpen: { state: !0 }
  };
  _tierDraft;
  constructor() {
    super(), this._config = {}, this._advancedOpen = !1;
  }
  setConfig(e) {
    this._config = { ...e }, e.electricity_pricing?.mode === "tiers" && Array.isArray(e.electricity_pricing.tiers) && (this._tierDraft = e.electricity_pricing.tiers.map((t) => ({ ...t }))), (e.self_consumption_entity || e.self_consumption_baseline !== void 0 || e.use_location_seasonality === !0 || e.apply_annual_discount === !0 || e.use_historical_statistics === !0 || (e.annual_discount_rate ?? 0) !== 0 || e.show_breakdown === !1 || e.show_energy_values === !1 || e.show_money_values === !1 || e.show_payback_date === !1 || e.show_progress === !1 || e.payback_date_format === "relative") && (this._advancedOpen = !0);
  }
  toggleAdvanced() {
    this._advancedOpen = !this._advancedOpen;
  }
  emitConfig(e) {
    this._config = e, this.dispatchEvent(
      new CustomEvent("config-changed", {
        detail: { config: this._config },
        bubbles: !0,
        composed: !0
      })
    );
  }
  changed(e) {
    const t = e.target, i = [
      "investment_cost",
      "electricity_price",
      "feed_in_tariff",
      "self_consumption_baseline",
      "production_energy_baseline",
      "export_energy_baseline",
      "annual_discount_rate"
    ].includes(t.name), r = { ...this._config };
    if (t.type === "checkbox")
      r[t.name] = t.checked;
    else if (i) {
      const s = t.value.trim();
      if (!s)
        delete r[t.name];
      else {
        const a = Number(s);
        if (!Number.isFinite(a)) return;
        r[t.name] = a;
      }
    } else
      r[t.name] = t.value;
    this.emitConfig(r);
  }
  entityChanged(e, t) {
    const i = t.detail?.value, r = typeof i == "string" ? i.trim() : "", s = { ...this._config };
    r ? s[e] = r : delete s[e], this.emitConfig(s);
  }
  changePricingMode(e) {
    const t = e.target.value, i = { ...this._config };
    t === "tiers" ? i.electricity_pricing = {
      mode: "tiers",
      tiers: (this._tierDraft ?? [{ from_kwh: 0, price: i.electricity_price ?? 0.3 }]).map(
        (r) => ({ ...r })
      )
    } : (i.electricity_pricing?.mode === "tiers" && (this._tierDraft = i.electricity_pricing.tiers.map((r) => ({ ...r })), i.electricity_price ??= this._tierDraft[0]?.price ?? 0.3), delete i.electricity_pricing), this.emitConfig(i);
  }
  priceTiers() {
    const e = this._config.electricity_pricing;
    return e?.mode === "tiers" && Array.isArray(e.tiers) ? e.tiers : [];
  }
  emitTiers(e) {
    this._tierDraft = e, this.emitConfig({ ...this._config, electricity_pricing: { mode: "tiers", tiers: e } });
  }
  async addTier() {
    const e = this.priceTiers(), t = e.at(-1);
    this.emitTiers([
      ...e,
      {
        from_kwh: t ? t.from_kwh + 1e3 : 0,
        price: t?.price ?? this._config.electricity_price ?? 0.3
      }
    ]), await this.updateComplete, this.shadowRoot?.querySelector(`[name="tier_${e.length}_from_kwh"]`)?.focus();
  }
  async removeTier(e) {
    e !== 0 && (this.emitTiers(this.priceTiers().filter((t, i) => i !== e)), await this.updateComplete, this.shadowRoot?.querySelector(`[name="tier_${e - 1}_price"]`)?.focus());
  }
  changeTier(e, t, i) {
    if (e === 0 && t === "from_kwh" && this.priceTiers()[0]?.from_kwh === 0) return;
    const r = i.target, s = this.priceTiers().map((a) => ({ ...a }));
    if (s[e]) {
      if (!r.value.trim()) delete s[e][t];
      else {
        const a = Number(r.value);
        if (!Number.isFinite(a)) return;
        s[e][t] = a;
      }
      this.emitTiers(s);
    }
  }
  priceTierEditor(e, t, i, r, s) {
    const a = this._config.currency ?? this.hass?.config?.currency ?? "EUR";
    return m`<fieldset class="price-tier">
      <legend>${r.pricing_tier} ${t + 1}</legend>
      <div class="tier-fields">
        <label
          >${r.pricing_from}<input
            name=${`tier_${t}_from_kwh`}
            type="number"
            min="0"
            step="any"
            .value=${String(e.from_kwh ?? "")}
            ?readonly=${t === 0 && e.from_kwh === 0}
            required
            aria-describedby="pricing-help pricing-error"
            aria-invalid=${s === "from_kwh" ? "true" : "false"}
            @change=${(o) => this.changeTier(t, "from_kwh", o)}
        /></label>
        <label
          >${r.pricing_price} (${a}/kWh)<input
            name=${`tier_${t}_price`}
            type="number"
            min="0"
            step="any"
            .value=${String(e.price ?? "")}
            required
            aria-describedby="pricing-price-help pricing-error"
            aria-invalid=${s === "price" ? "true" : "false"}
            @change=${(o) => this.changeTier(t, "price", o)}
        /></label>
      </div>
      <div class="tier-footer">
        <span>${t === i - 1 ? r.pricing_unlimited : r.pricing_until_next}</span>
        ${t > 0 ? m`<button
                type="button"
                class="remove-tier"
                aria-label=${`${r.pricing_remove} ${t + 1}`}
                @click=${() => this.removeTier(t)}
              >
                ${r.pricing_remove}
              </button>` : _}
      </div>
    </fieldset>`;
  }
  pricingEditor(e) {
    const t = this._config.electricity_pricing?.mode === "tiers", i = this.priceTiers(), r = Xe(this._config.electricity_pricing), s = {
      mode: e.pricing_error_mode,
      tiers: e.pricing_error_tiers,
      from_kwh: e.pricing_error_from_kwh,
      price: e.pricing_error_price
    };
    return m`<section class="electricity-pricing">
      <label
        >${e.electricity_pricing}<select
          name="electricity_pricing_mode"
          .value=${t ? "tiers" : "fixed"}
          @change=${this.changePricingMode}
        >
          <option value="fixed" ?selected=${!t}>${e.pricing_fixed}</option>
          <option value="tiers" ?selected=${t}>${e.pricing_tiers}</option>
        </select></label
      >
      ${t ? m`<p id="pricing-help">${e.pricing_description}</p>
              <p id="pricing-price-help">${e.pricing_price_help}</p>
              ${i.map((a, o) => this.priceTierEditor(a, o, i.length, e, r))}
              <p id="pricing-error" class="pricing-error" role="alert">
                ${r ? s[r] : _}
              </p>
              <button
                type="button"
                class="add-tier"
                ?disabled=${!!r && i.length > 0}
                @click=${this.addTier}
              >
                ${e.pricing_add}
              </button>` : m`<label
              >${e.electricity_price}<input
                name="electricity_price"
                type="number"
                min="0"
                step="any"
                .value=${String(this._config.electricity_price ?? "")}
                @change=${this.changed}
            /></label>`}
    </section>`;
  }
  addIndividualConsumer() {
    const e = [...this._config.individual_consumers ?? []];
    e.push({ name: "", entity: "", value_per_kwh: 0, baseline: 0 }), this.emitConfig({ ...this._config, individual_consumers: e });
  }
  removeIndividualConsumer(e) {
    const t = [...this._config.individual_consumers ?? []];
    t.splice(e, 1);
    const i = { ...this._config };
    t.length > 0 ? i.individual_consumers = t : delete i.individual_consumers, this.emitConfig(i);
  }
  changeIndividualConsumer(e, t, i) {
    const r = (this._config.individual_consumers ?? []).map((a) => ({
      ...a
    })), s = r[e];
    if (s) {
      if (t === "value_per_kwh" || t === "baseline") {
        const a = String(i ?? "").trim();
        if (!a && t === "baseline") delete s.baseline;
        else {
          const o = Number(a);
          if (!Number.isFinite(o)) return;
          s[t] = o;
        }
      } else {
        const a = String(i ?? "").trim();
        s[t] = a;
      }
      this.emitConfig({ ...this._config, individual_consumers: r });
    }
  }
  individualConsumerEntityField(e, t, i) {
    return this.hass && customElements.get("ha-entity-picker") ? m`<ha-entity-picker
        .hass=${this.hass}
        .value=${e.entity}
        .label=${i}
        .includeDomains=${["sensor"]}
        .allowCustomEntity=${!0}
        @value-changed=${(s) => this.changeIndividualConsumer(t, "entity", s.detail?.value)}
      ></ha-entity-picker>` : m`<label
      >${i}<input
        type="text"
        .value=${e.entity}
        @change=${(s) => this.changeIndividualConsumer(t, "entity", s.target.value)}
    /></label>`;
  }
  entityField(e, t) {
    const i = String(this._config[e] ?? "");
    return this.hass && customElements.get("ha-entity-picker") ? m`<ha-entity-picker
        .hass=${this.hass}
        .value=${i}
        .label=${t}
        .includeDomains=${["sensor"]}
        .allowCustomEntity=${!0}
        @value-changed=${(s) => this.entityChanged(e, s)}
      ></ha-entity-picker>` : m`<label
      >${t}<input name=${e} type="text" .value=${i} @change=${this.changed}
    /></label>`;
  }
  render() {
    const e = Bt[(this._config.locale ?? this.hass?.locale?.language ?? navigator.language).startsWith("de") ? "de" : "en"], t = [
      ["start_date", e.start_date, "date"],
      ["investment_cost", e.investment_cost, "number"],
      ["feed_in_tariff", e.feed_in_tariff, "number"]
    ], i = [
      ["production_energy_baseline", e.production_energy_baseline, "number"],
      ["export_energy_baseline", e.export_energy_baseline, "number"]
    ], r = [
      ["self_consumption_baseline", e.self_consumption_baseline, "number"],
      ["annual_discount_rate", e.annual_discount_rate, "number"]
    ], s = ([o, c, l]) => m`<label
        >${c}<input
          name=${o}
          type=${l}
          step="any"
          .value=${String(this._config[o] ?? "")}
          @change=${this.changed}
      /></label>`, a = (o) => m`<label
        ><input
          name=${o}
          type="checkbox"
          .checked=${o === "show_contribution_segments" || o === "use_location_seasonality" || o === "apply_annual_discount" ? this._config[o] === !0 : this._config[o] !== !1}
          @change=${this.changed}
        />${e[o]}</label
      >`;
    return m`${t.map(
      s
    )}${this.pricingEditor(e)}${this.entityField("production_energy_entity", e.production_energy_entity)}${this.entityField("export_energy_entity", e.export_energy_entity)}${i.map(
      s
    )}
      <section class="individual-consumers">
        <h3>${e.individual_consumers}</h3>
        <p>${e.individual_consumers_description}</p>
        ${(this._config.individual_consumers ?? []).map(
      (o, c) => m`<fieldset>
              <legend>${o.name || `${e.individual_consumers} ${c + 1}`}</legend>
              <label
                >${e.individual_consumer_name}<input
                  type="text"
                  .value=${o.name}
                  @change=${(l) => this.changeIndividualConsumer(
        c,
        "name",
        l.target.value
      )}
              /></label>
              ${this.individualConsumerEntityField(
        o,
        c,
        e.individual_consumer_entity
      )}
              <label
                >${e.individual_consumer_value}<input
                  type="number"
                  min="0"
                  step="any"
                  .value=${String(o.value_per_kwh)}
                  @change=${(l) => this.changeIndividualConsumer(
        c,
        "value_per_kwh",
        l.target.value
      )}
              /></label>
              <label
                >${e.individual_consumer_baseline}<input
                  type="number"
                  step="any"
                  .value=${String(o.baseline ?? "")}
                  @change=${(l) => this.changeIndividualConsumer(
        c,
        "baseline",
        l.target.value
      )}
              /></label>
              <button
                type="button"
                class="remove-consumer"
                @click=${() => this.removeIndividualConsumer(c)}
              >
                ${e.individual_consumer_remove}
              </button>
            </fieldset>`
    )}
        <button type="button" class="add-consumer" @click=${this.addIndividualConsumer}>
          ${e.individual_consumer_add}
        </button>
      </section>
      <label
        >${e.display_style}<select
          name="display_style"
          .value=${this._config.display_style ?? "full"}
          @change=${this.changed}
        >
          <option value="full">${e.display_style_full}</option>
          <option value="compact">${e.display_style_compact}</option>
        </select></label
      >${a("show_contribution_segments")}
      <button
        class="advanced-toggle"
        type="button"
        aria-expanded=${this._advancedOpen ? "true" : "false"}
        @click=${this.toggleAdvanced}
      >
        <span>${e.advanced_settings}</span>
        <ha-icon icon=${this._advancedOpen ? "mdi:chevron-up" : "mdi:chevron-down"}></ha-icon>
      </button>
      ${this._advancedOpen ? m`<section class="advanced-settings">
              <p>${e.advanced_settings_description}</p>
              ${this.entityField("self_consumption_entity", e.self_consumption_entity)}
              ${r.map(s)} ${a("show_breakdown")}
              ${a("show_energy_values")} ${a("show_money_values")}
              ${a("show_payback_date")}
              <label
                >${e.payback_date_format}<select
                  name="payback_date_format"
                  .value=${this._config.payback_date_format ?? "absolute"}
                  @change=${this.changed}
                >
                  <option value="absolute">${e.payback_date_format_absolute}</option>
                  <option value="relative">${e.payback_date_format_relative}</option>
                </select></label
              >
              ${this._config.payback_date_format === "relative" ? m`<label
                      >${e.payback_date_relative_reference}<select
                        name="payback_date_relative_reference"
                        .value=${this._config.payback_date_relative_reference ?? "now"}
                        @change=${this.changed}
                      >
                        <option value="now">${e.payback_date_relative_reference_now}</option>
                        <option value="start_date">
                          ${e.payback_date_relative_reference_start_date}
                        </option>
                      </select></label
                    >` : _}
              ${a("show_progress")} ${a("use_location_seasonality")}
              ${a("apply_annual_discount")}
            </section>` : _}`;
  }
  static styles = Kt;
}
customElements.define("pv-payback-card-editor", qt);
export {
  de as BoundedCache,
  Jt as MAXIMUM_FORECAST_DAYS,
  Lt as PVPaybackCard,
  qt as PVPaybackCardEditor,
  ee as appliesAnnualDiscount,
  bt as assertConfigStructure,
  G as cacheKey,
  me as calculateAnnualReturn,
  oe as calculatePayback,
  _t as calculateScenarioComparisons,
  lt as calculateSeasonalPaybackDate,
  E as calendarDay,
  ct as calendarDuration,
  yt as chooseEnergyValue,
  Me as dailyEnergyFromStatistics,
  H as dateKey,
  Te as displayName,
  Ge as distributeHistoricalEnergy,
  Xe as electricityPricingError,
  Ce as electricityTierContributions,
  ye as energyToKwh,
  qe as historicalStatisticsCacheKey,
  Z as isUnit,
  mt as latestValidEnergyFromHistory,
  dt as loadHistoricalStatistics,
  gt as loadLastValidEnergyHistory,
  ft as parseCachedEnergy,
  Pe as readCachedEnergy,
  ae as statisticDailyDeltas,
  vt as validConfig,
  re as validLocation,
  st as withDisplayDefaults
};
