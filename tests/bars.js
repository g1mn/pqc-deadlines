// 棒グラフの文字が自分の棒、隣の棒、隣の文字、図の端をはみ出していないかを調べ、はみ出した文字を返す
window.bars = () => {
  const sv = document.querySelector(".tl svg"); if (!sv) return [];
  const box = (e) => { const b = e.getBBox(); return { t: e.textContent, x: b.x, r: b.x + b.width, y: b.y, b: b.y + b.height }; }, bad = [];
  const T = [...sv.querySelectorAll("text")].map(box), R = [...sv.querySelectorAll("rect:not(.yr1), circle")].map(box), row = (a, b) => a.y < b.b - 2 && b.y < a.b - 2;
  T.forEach((t, i) => {
    if (t.r > sv.viewBox.baseVal.width + 1) bad.push(`図の端をはみ出す '${t.t}'`);
    for (const r of R) if (row(t, r) && t.x < r.r && t.r > r.x && !(t.x >= r.x && t.r <= r.r - 2)) bad.push(`棒をはみ出す '${t.t}' ${Math.round(t.r - r.r)}`);
    for (const u of T.slice(i + 1)) if (row(t, u) && t.x < u.r + 4 && u.x < t.r + 4) bad.push(`文字どうしが重なる '${t.t}' '${u.t}'`);
  });
  return bad;
};
