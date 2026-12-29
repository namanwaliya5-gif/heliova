"""Fetch Gaia DR3 astrometry and generate the compact educational atlas sample.
Data: ESA/Gaia/DPAC, CC BY-NC 3.0 IGO. See README for acknowledgement.
"""
import base64
import csv
import hashlib
import math
import struct
import sys
import urllib.parse
import urllib.request
from pathlib import Path

QUERY = """SELECT TOP 30000 source_id,ra,dec,parallax,phot_g_mean_mag,bp_rp FROM gaiadr3.gaia_source WHERE parallax > 10 AND parallax_over_error > 10 AND phot_g_mean_mag IS NOT NULL AND random_index < 200000000"""
URL = 'https://gea.esac.esa.int/tap-server/tap/sync?' + urllib.parse.urlencode(
    dict(REQUEST='doQuery', LANG='ADQL', FORMAT='csv', QUERY=QUERY))

def main():
    if len(sys.argv) > 1:
        lines = Path(sys.argv[1]).read_text().splitlines()
    else:
        with urllib.request.urlopen(URL, timeout=180) as response:
            lines = response.read().decode('utf-8').splitlines()
    rows = {}
    for row in csv.DictReader(lines):
        try:
            ident = int(row['source_id'])
            ra, dec = map(math.radians, (float(row['ra']), float(row['dec'])))
            d = 1000 / float(row['parallax'])
            mag = float(row['phot_g_mean_mag']) - 5 * math.log10(d) + 5
            color = float(row['bp_rp']) if row['bp_rp'].strip() else 99.
            if not (0 < d < 100.0001 and math.isfinite(mag)):
                continue
            xyz = (d*math.cos(dec)*math.cos(ra), d*math.cos(dec)*math.sin(ra), d*math.sin(dec))
            rows[ident] = struct.pack('<Qhhhhh', ident, *(round(v*200) for v in xyz),
                                      round(mag*100), round(color*100) if math.isfinite(color) else 9900)
        except (ValueError, OverflowError, KeyError, struct.error):
            continue
    # Deterministic hash selection from returned sources, not a complete volume census.
    selected = sorted(rows, key=lambda i: hashlib.sha256(str(i).encode()).digest())[:12000]
    if len(selected) < 1000:
        raise ValueError('Incomplete Gaia response')
    raw = b''.join(rows[i] for i in selected)
    data = base64.b64encode(raw).decode()
    target = Path(__file__).resolve().parents[1] / 'gaiadata.js'
    target.write_text('// Gaia DR3 sample: ESA/Gaia/DPAC; CC BY-NC 3.0 IGO. See README.\n'
                      '// Little endian: uint64 source ID; int16 XYZ (1/200 pc), Gmag and BP-RP (1/100).\n'
                      'const GaiaPacked = "' + data + '";\n'
                      'if(typeof module!=="undefined")module.exports=GaiaPacked;\n')
    print(f'{len(selected)} sources, {len(raw)} bytes, sha256 {hashlib.sha256(raw).hexdigest()}')

if __name__ == '__main__':
    main()
