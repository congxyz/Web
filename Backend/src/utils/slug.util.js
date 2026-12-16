function slugify(value) {
  return String(value || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/"/g, '')
    .replace(/\+/g, ' plus')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function makeSkuCode(prefix, parts = []) {
  const clean = parts
    .map((p) =>
      String(p || '')
        .toUpperCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/Đ/g, 'D')
        .replace(/[^A-Z0-9]+/g, '')
        .slice(0, 6)
    )
    .filter(Boolean);
  return [prefix, ...clean].join('-');
}

module.exports = {
  slugify,
  makeSkuCode
};
