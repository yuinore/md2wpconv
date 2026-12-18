const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const METERS_PER_INCH = 0.0254;
const PHYS_UNIT_METER = 1;

const CRC32_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) {
      c = (c & 1) !== 0 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[n] = c >>> 0;
  }
  return table;
})();

/**
 * Embed physical pixel density (DPI) into a PNG byte array via a `pHYs` chunk
 * without modifying image pixel data. Existing `pHYs` chunks are replaced.
 */
export function setPngDpi(
  pngBytes: Uint8Array,
  dpi: number,
): Uint8Array<ArrayBuffer> {
  if (!hasPngSignature(pngBytes)) {
    throw new Error('Invalid PNG signature');
  }

  const physChunk = createPhysChunk(dpi);
  const view = new DataView(
    pngBytes.buffer,
    pngBytes.byteOffset,
    pngBytes.byteLength,
  );
  const parts: Uint8Array[] = [pngBytes.subarray(0, PNG_SIGNATURE.length)];
  let totalLength = PNG_SIGNATURE.length;
  let offset = PNG_SIGNATURE.length;
  let insertedPhys = false;

  while (offset < pngBytes.length) {
    if (offset + 12 > pngBytes.length) {
      throw new Error('Truncated PNG chunk');
    }

    const dataLength = view.getUint32(offset, false);
    const chunkEnd = offset + 12 + dataLength;
    if (chunkEnd > pngBytes.length) {
      throw new Error('Truncated PNG chunk data');
    }

    const chunkType = readChunkType(pngBytes, offset + 4);
    if (chunkType !== 'pHYs') {
      const chunk = pngBytes.subarray(offset, chunkEnd);
      parts.push(chunk);
      totalLength += chunk.length;

      if (chunkType === 'IHDR') {
        parts.push(physChunk);
        totalLength += physChunk.length;
        insertedPhys = true;
      }
    }

    offset = chunkEnd;
  }

  if (!insertedPhys) {
    throw new Error('PNG is missing IHDR chunk');
  }

  const output = new Uint8Array(totalLength);
  let writeOffset = 0;
  for (const part of parts) {
    output.set(part, writeOffset);
    writeOffset += part.length;
  }
  return output;
}

export async function setPngBlobDpi(blob: Blob, dpi: number): Promise<Blob> {
  const buffer = await blob.arrayBuffer();
  const updated = setPngDpi(new Uint8Array(buffer), dpi);
  return new Blob([updated], { type: 'image/png' });
}

function hasPngSignature(bytes: Uint8Array): boolean {
  if (bytes.length < PNG_SIGNATURE.length) {
    return false;
  }
  return PNG_SIGNATURE.every((value, index) => bytes[index] === value);
}

function readChunkType(bytes: Uint8Array, offset: number): string {
  return String.fromCharCode(
    bytes[offset],
    bytes[offset + 1],
    bytes[offset + 2],
    bytes[offset + 3],
  );
}

function createPhysChunk(dpi: number): Uint8Array<ArrayBuffer> {
  const pixelsPerMeter = Math.round(dpi / METERS_PER_INCH);
  const chunk = new Uint8Array(4 + 4 + 9 + 4);
  const view = new DataView(chunk.buffer);

  view.setUint32(0, 9, false);
  chunk[4] = 0x70; // 'p'
  chunk[5] = 0x48; // 'H'
  chunk[6] = 0x59; // 'Y'
  chunk[7] = 0x73; // 's'
  view.setUint32(8, pixelsPerMeter, false);
  view.setUint32(12, pixelsPerMeter, false);
  chunk[16] = PHYS_UNIT_METER;

  const checksum = crc32(chunk.subarray(4, 17));
  view.setUint32(17, checksum, false);
  return chunk;
}

function crc32(bytes: Uint8Array): number {
  let c = 0xffffffff;
  for (const byte of bytes) {
    c = CRC32_TABLE[(c ^ byte) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}
