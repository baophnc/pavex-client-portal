const DATA_CODEWORDS_M = [0, 16, 28, 44, 64, 86, 108, 124, 154, 182, 216] as const;
const ECC_CODEWORDS_PER_BLOCK_M = [0, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26] as const;
const BLOCK_COUNT_M = [0, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5] as const;
const ALIGNMENT_POSITIONS: Record<number, readonly number[]> = {
  1: [],
  2: [6, 18],
  3: [6, 22],
  4: [6, 26],
  5: [6, 30],
  6: [6, 34],
  7: [6, 22, 38],
  8: [6, 24, 42],
  9: [6, 26, 46],
  10: [6, 28, 50],
};

export type QrMatrix = readonly (readonly boolean[])[];

class BitBuffer {
  private readonly bits: number[] = [];

  append(value: number, length: number) {
    for (let bit = length - 1; bit >= 0; bit -= 1) {
      this.bits.push((value >>> bit) & 1);
    }
  }

  appendBytes(bytes: Uint8Array) {
    for (const byte of bytes) this.append(byte, 8);
  }

  get length() {
    return this.bits.length;
  }

  toCodewords() {
    const result = new Uint8Array(Math.ceil(this.bits.length / 8));
    this.bits.forEach((bit, index) => {
      result[index >>> 3] |= bit << (7 - (index & 7));
    });
    return result;
  }
}

function chooseVersion(byteLength: number) {
  for (let version = 1; version <= 10; version += 1) {
    const countBits = version <= 9 ? 8 : 16;
    const requiredBits = 4 + countBits + byteLength * 8;
    if (requiredBits <= DATA_CODEWORDS_M[version]! * 8) return version;
  }
  throw new Error("QR payload is too long for the printable label encoder.");
}

function buildDataCodewords(bytes: Uint8Array, version: number) {
  const capacity = DATA_CODEWORDS_M[version]!;
  const capacityBits = capacity * 8;
  const buffer = new BitBuffer();
  buffer.append(0b0100, 4); // Byte mode.
  buffer.append(bytes.length, version <= 9 ? 8 : 16);
  buffer.appendBytes(bytes);

  buffer.append(0, Math.min(4, capacityBits - buffer.length));
  while (buffer.length % 8 !== 0) buffer.append(0, 1);

  const initial = buffer.toCodewords();
  const result = new Uint8Array(capacity);
  result.set(initial);
  let pad = 0xec;
  for (let index = initial.length; index < result.length; index += 1) {
    result[index] = pad;
    pad = pad === 0xec ? 0x11 : 0xec;
  }
  return result;
}

function gfMultiply(left: number, right: number) {
  let x = left;
  let y = right;
  let result = 0;
  while (y !== 0) {
    if ((y & 1) !== 0) result ^= x;
    y >>>= 1;
    x <<= 1;
    if ((x & 0x100) !== 0) x ^= 0x11d;
  }
  return result;
}

function reedSolomonGenerator(degree: number) {
  let polynomial = [1];
  let root = 1;

  for (let index = 0; index < degree; index += 1) {
    const next = new Array<number>(polynomial.length + 1).fill(0);
    for (let term = 0; term < polynomial.length; term += 1) {
      next[term] ^= polynomial[term]!;
      next[term + 1] ^= gfMultiply(polynomial[term]!, root);
    }
    polynomial = next;
    root = gfMultiply(root, 2);
  }

  return polynomial;
}

function reedSolomonRemainder(data: Uint8Array, degree: number) {
  const generator = reedSolomonGenerator(degree);
  const remainder = new Uint8Array(degree);

  for (const byte of data) {
    const factor = byte ^ remainder[0]!;
    remainder.copyWithin(0, 1);
    remainder[degree - 1] = 0;
    for (let index = 0; index < degree; index += 1) {
      remainder[index] ^= gfMultiply(generator[index + 1]!, factor);
    }
  }

  return remainder;
}

function addErrorCorrection(data: Uint8Array, version: number) {
  const blockCount = BLOCK_COUNT_M[version]!;
  const eccLength = ECC_CODEWORDS_PER_BLOCK_M[version]!;
  const shortLength = Math.floor(data.length / blockCount);
  const longBlockCount = data.length % blockCount;
  const shortBlockCount = blockCount - longBlockCount;
  const dataBlocks: Uint8Array[] = [];
  const eccBlocks: Uint8Array[] = [];
  let offset = 0;

  for (let index = 0; index < blockCount; index += 1) {
    const length = shortLength + (index >= shortBlockCount ? 1 : 0);
    const block = data.slice(offset, offset + length);
    offset += length;
    dataBlocks.push(block);
    eccBlocks.push(reedSolomonRemainder(block, eccLength));
  }

  const result: number[] = [];
  const maximumDataLength = Math.max(...dataBlocks.map((block) => block.length));
  for (let column = 0; column < maximumDataLength; column += 1) {
    for (const block of dataBlocks) {
      if (column < block.length) result.push(block[column]!);
    }
  }
  for (let column = 0; column < eccLength; column += 1) {
    for (const block of eccBlocks) result.push(block[column]!);
  }

  return Uint8Array.from(result);
}

function bchRemainder(value: number, generator: number) {
  let result = value;
  const generatorDegree = 31 - Math.clz32(generator);
  while (result !== 0 && 31 - Math.clz32(result) >= generatorDegree) {
    result ^= generator << ((31 - Math.clz32(result)) - generatorDegree);
  }
  return result;
}

class MatrixBuilder {
  readonly size: number;
  private readonly modules: (boolean | null)[][];
  private readonly functionModules: boolean[][];

  constructor(private readonly version: number) {
    this.size = 17 + version * 4;
    this.modules = Array.from({ length: this.size }, () => Array<boolean | null>(this.size).fill(null));
    this.functionModules = Array.from({ length: this.size }, () => Array<boolean>(this.size).fill(false));
    this.drawFunctionPatterns();
  }

  private setFunction(x: number, y: number, value: boolean) {
    if (x < 0 || y < 0 || x >= this.size || y >= this.size) return;
    this.modules[y]![x] = value;
    this.functionModules[y]![x] = true;
  }

  private drawFinder(centerX: number, centerY: number) {
    for (let dy = -4; dy <= 4; dy += 1) {
      for (let dx = -4; dx <= 4; dx += 1) {
        const distance = Math.max(Math.abs(dx), Math.abs(dy));
        this.setFunction(centerX + dx, centerY + dy, distance !== 2 && distance !== 4);
      }
    }
  }

  private drawAlignment(centerX: number, centerY: number) {
    for (let dy = -2; dy <= 2; dy += 1) {
      for (let dx = -2; dx <= 2; dx += 1) {
        this.setFunction(centerX + dx, centerY + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
      }
    }
  }

  private drawVersionInformation() {
    if (this.version < 7) return;
    const raw = this.version << 12;
    const bits = raw | bchRemainder(raw, 0x1f25);
    for (let index = 0; index < 18; index += 1) {
      const value = ((bits >>> index) & 1) !== 0;
      const a = this.size - 11 + (index % 3);
      const b = Math.floor(index / 3);
      this.setFunction(a, b, value);
      this.setFunction(b, a, value);
    }
  }

  private drawFormatInformation(mask: number) {
    const formatData = mask; // Error correction level M uses format bits 00.
    const raw = formatData << 10;
    const bits = (raw | bchRemainder(raw, 0x537)) ^ 0x5412;
    const bit = (index: number) => ((bits >>> index) & 1) !== 0;

    for (let index = 0; index <= 5; index += 1) this.setFunction(8, index, bit(index));
    this.setFunction(8, 7, bit(6));
    this.setFunction(8, 8, bit(7));
    this.setFunction(7, 8, bit(8));
    for (let index = 9; index < 15; index += 1) this.setFunction(14 - index, 8, bit(index));

    for (let index = 0; index < 8; index += 1) this.setFunction(this.size - 1 - index, 8, bit(index));
    for (let index = 8; index < 15; index += 1) this.setFunction(8, this.size - 15 + index, bit(index));
    this.setFunction(8, this.size - 8, true);
  }

  private drawFunctionPatterns() {
    this.drawFinder(3, 3);
    this.drawFinder(this.size - 4, 3);
    this.drawFinder(3, this.size - 4);

    for (let index = 0; index < this.size; index += 1) {
      if (!this.functionModules[6]![index]) this.setFunction(index, 6, index % 2 === 0);
      if (!this.functionModules[index]![6]) this.setFunction(6, index, index % 2 === 0);
    }

    const positions = ALIGNMENT_POSITIONS[this.version] ?? [];
    for (const y of positions) {
      for (const x of positions) {
        const overlapsFinder =
          (x === 6 && y === 6) ||
          (x === 6 && y === this.size - 7) ||
          (x === this.size - 7 && y === 6);
        if (!overlapsFinder) this.drawAlignment(x, y);
      }
    }

    this.drawVersionInformation();
    this.drawFormatInformation(0);
  }

  placeData(codewords: Uint8Array, mask = 0) {
    let bitIndex = 0;
    let upward = true;

    for (let right = this.size - 1; right >= 1; right -= 2) {
      if (right === 6) right -= 1;
      for (let step = 0; step < this.size; step += 1) {
        const y = upward ? this.size - 1 - step : step;
        for (let offset = 0; offset < 2; offset += 1) {
          const x = right - offset;
          if (this.functionModules[y]![x]) continue;

          let value = false;
          if (bitIndex < codewords.length * 8) {
            value = ((codewords[bitIndex >>> 3]! >>> (7 - (bitIndex & 7))) & 1) !== 0;
            bitIndex += 1;
          }
          if (this.mask(mask, x, y)) value = !value;
          this.modules[y]![x] = value;
        }
      }
      upward = !upward;
    }

    this.drawFormatInformation(mask);
  }

  private mask(mask: number, x: number, y: number) {
    switch (mask) {
      case 0: return (x + y) % 2 === 0;
      case 1: return y % 2 === 0;
      case 2: return x % 3 === 0;
      case 3: return (x + y) % 3 === 0;
      case 4: return (Math.floor(y / 2) + Math.floor(x / 3)) % 2 === 0;
      case 5: return (x * y) % 2 + (x * y) % 3 === 0;
      case 6: return ((x * y) % 2 + (x * y) % 3) % 2 === 0;
      case 7: return ((x + y) % 2 + (x * y) % 3) % 2 === 0;
      default: return false;
    }
  }


  penaltyScore() {
    const matrix = this.finish();
    let score = 0;

    const scoreLine = (line: readonly boolean[]) => {
      let lineScore = 0;
      let runColor = line[0]!;
      let runLength = 1;
      for (let index = 1; index < line.length; index += 1) {
        if (line[index] === runColor) {
          runLength += 1;
        } else {
          if (runLength >= 5) lineScore += 3 + runLength - 5;
          runColor = line[index]!;
          runLength = 1;
        }
      }
      if (runLength >= 5) lineScore += 3 + runLength - 5;

      for (let index = 0; index <= line.length - 11; index += 1) {
        const slice = line.slice(index, index + 11).map((value) => value ? 1 : 0).join("");
        if (slice === "10111010000" || slice === "00001011101") lineScore += 40;
      }
      return lineScore;
    };

    for (let y = 0; y < this.size; y += 1) score += scoreLine(matrix[y]!);
    for (let x = 0; x < this.size; x += 1) {
      score += scoreLine(matrix.map((row) => row[x]!));
    }

    for (let y = 0; y < this.size - 1; y += 1) {
      for (let x = 0; x < this.size - 1; x += 1) {
        const color = matrix[y]![x]!;
        if (
          matrix[y]![x + 1] === color &&
          matrix[y + 1]![x] === color &&
          matrix[y + 1]![x + 1] === color
        ) score += 3;
      }
    }

    const dark = matrix.reduce((total, row) => total + row.filter(Boolean).length, 0);
    const total = this.size * this.size;
    score += Math.floor(Math.abs(dark * 20 - total * 10) / total) * 10;
    return score;
  }

  finish(): QrMatrix {
    return this.modules.map((row) => row.map((cell) => cell === true));
  }
}

export function createQrMatrix(payload: string): QrMatrix {
  const bytes = new TextEncoder().encode(payload);
  const version = chooseVersion(bytes.length);
  const data = buildDataCodewords(bytes, version);
  const codewords = addErrorCorrection(data, version);
  let bestMatrix: QrMatrix | null = null;
  let bestScore = Number.POSITIVE_INFINITY;

  for (let mask = 0; mask < 8; mask += 1) {
    const builder = new MatrixBuilder(version);
    builder.placeData(codewords, mask);
    const score = builder.penaltyScore();
    if (score < bestScore) {
      bestScore = score;
      bestMatrix = builder.finish();
    }
  }

  if (!bestMatrix) throw new Error("Could not encode QR payload.");
  return bestMatrix;
}
