(() => {
  const selectors = ["area", "rank", "status", "origin"];
  const query = document.querySelector("#query");
  const result = document.querySelector("#results");
  const rows = [...document.querySelectorAll("tbody tr")];
  const controls = selectors.map((key) => [key, document.querySelector("#" + key)]);
  const parameters = new URLSearchParams(location.search);
  query.value = parameters.get("q") || "";
  for (const [key, control] of controls) control.value = parameters.get(key) || "";
  const filter = () => {
    const terms = query.value.toLocaleLowerCase().trim().split(/\s+/);
    let matches = 0;
    for (const row of rows) {
      const text = row.dataset.search.toLocaleLowerCase();
      const matchesSearch = terms.every((term) => text.includes(term));
      const matchesFilters = controls.every(([key, selection]) =>
        !selection.value || selection.value === row.dataset[key]);
      row.hidden = !(matchesSearch && matchesFilters);
      if (!row.hidden) matches++;
    }
    result.textContent = matches ? matches + " 项" : "没有符合条件的条目";
  };
  query.addEventListener("input", filter);
  for (const [, control] of controls) control.addEventListener("change", filter);
  filter();
})();
