// ../../../node_modules/vue-demi/lib/index.mjs
var isVue2 = false;
function set(target, key, val) {
  if (Array.isArray(target)) {
    target.length = Math.max(target.length, key);
    target.splice(key, 1, val);
    return val;
  }
  target[key] = val;
  return val;
}

export {
  isVue2,
  set
};
//# sourceMappingURL=chunk-6NIBYEXJ.js.map
