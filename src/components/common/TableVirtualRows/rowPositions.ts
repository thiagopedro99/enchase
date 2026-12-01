const lowBit = (index: number) => index & -index

const heightEpsilon = 0.01

export interface MeasuredRow {
  height: number
  base: number
}

export interface RowPositions {
  count: number
  estimate: () => number
  measuredCount: () => number
  isMeasured: (index: number) => boolean
  heightOf: (index: number) => number
  offsetOf: (index: number) => number
  total: () => number
  indexAt: (offset: number) => number
  measure: (index: number, height: number, base: number) => boolean
}

export const createRowPositions = (count: number, known: (index: number) => MeasuredRow | undefined, fixedEstimate: number | undefined, initialEstimate: number): RowPositions => {
  const heights = new Float64Array(count)
  const bases = new Float64Array(count)
  const sums = new Float64Array(count + 1)
  const counts = new Int32Array(count + 1)
  let measuredCount = 0
  let baseCount = 0
  let measuredBase = 0

  for (let index = 0; index < count; index += 1) {
    const measured = known(index)

    if (measured === undefined) continue

    heights[index] = measured.height
    bases[index] = measured.base
    sums[index + 1] = measured.height
    counts[index + 1] = 1
    measuredCount += 1

    if (measured.base > 0) {
      baseCount += 1
      measuredBase += measured.base
    }
  }

  for (let node = 1; node <= count; node += 1) {
    const parent = node + lowBit(node)

    if (parent > count) continue

    sums[parent] += sums[node]
    counts[parent] += counts[node]
  }

  const estimate = () => fixedEstimate ?? (baseCount > 0 ? measuredBase / baseCount : initialEstimate)

  const prefix = (tree: Float64Array | Int32Array, length: number) => {
    let result = 0

    for (let node = length; node > 0; node -= lowBit(node)) result += tree[node]

    return result
  }

  const offsetOf = (index: number) => {
    const length = Math.min(Math.max(Math.trunc(index), 0), count)

    return prefix(sums, length) + (length - prefix(counts, length)) * estimate()
  }

  const indexAt = (offset: number) => {
    let low = 0
    let high = count - 1

    while (low < high) {
      const middle = (low + high + 1) >> 1

      if (offsetOf(middle) <= offset) low = middle
      else high = middle - 1
    }

    return low
  }

  const measure = (index: number, height: number, base: number) => {
    const previous = heights[index]

    if (!(height > 0) || (Math.abs(previous - height) < heightEpsilon && Math.abs(bases[index] - base) < heightEpsilon)) return false

    for (let node = index + 1; node <= count; node += lowBit(node)) {
      sums[node] += height - previous
      if (previous === 0) counts[node] += 1
    }

    if (previous === 0) measuredCount += 1

    if (bases[index] > 0) {
      baseCount -= 1
      measuredBase -= bases[index]
    }

    if (base > 0) {
      baseCount += 1
      measuredBase += base
    }

    heights[index] = height
    bases[index] = base

    return true
  }

  return {
    count,
    estimate,
    measuredCount: () => measuredCount,
    isMeasured: (index) => heights[index] > 0,
    heightOf: (index) => (heights[index] > 0 ? heights[index] : estimate()),
    offsetOf,
    total: () => offsetOf(count),
    indexAt,
    measure
  }
}
