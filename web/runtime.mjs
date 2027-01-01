// Shared by the browser worker and the benchmark host. No imported functions.
export function connect(bytes) {
  const mod = new WebAssembly.Module(bytes)
  if (WebAssembly.Module.imports(mod).length) throw Error('Expected a standalone WASM module')
  const e = new WebAssembly.Instance(mod, {}).exports
  e.__wasm_call_ctors?.()
  const h = e.client_create()
  const encoder = new TextEncoder(), decoder = new TextDecoder()
  let trapped = !h
  return (op, arg = '') => {
    if (trapped) throw Error('The database engine stopped. Reopen this page.')
    const allocations = []
    function reserve(n) {
      const p = e.blood_alloc(Math.max(1, n), 16) >>> 0
      if (!p) throw Error('WASM ran out of memory')
      allocations.push([p, Math.max(1, n)])
      return p
    }
    function put(value) {
      const data = typeof value === 'string' ? encoder.encode(value) : value
      const p = reserve(data.length)
      new Uint8Array(e.memory.buffer, p, data.length).set(data)
      return [p, data.length]
    }
    let answer
    try {
      const seed = crypto.getRandomValues(new Uint8Array(48))
      const n = e.client_event(h, ...put(op), ...put(arg), ...put(seed), BigInt(Date.now())) >>> 0
      if (!n) throw Error('The query trapped. Reopen this page.')
      const p = reserve(n)
      if (e.client_read(h, p, n) !== n) throw Error('Incomplete response from Blood')
      answer = new Uint8Array(e.memory.buffer, p, n).slice()
    } catch (error) {
      trapped = true
      throw error
    } finally {
      if (!trapped) for (const [ptr, len] of allocations.reverse()) e.blood_free(ptr, len)
    }
    const data = answer.subarray(1)
    if (answer[0] !== 1) throw Error(decoder.decode(data))
    return op === 'save' ? data : decoder.decode(data)
  }
}
