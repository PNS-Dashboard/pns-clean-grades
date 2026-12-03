const store = (globalThis.browser ?? chrome).storage.local;
for (const id of ['keepAlive', 'autoLogin']) {
  const box = document.getElementById(id);
  store.get(id).then(v => { box.checked = !!v[id]; });
  box.onchange = () => store.set({ [id]: box.checked });
}
