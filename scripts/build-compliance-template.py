"""Generate the public, blank Excel capture template (no third-party packages).
Run from the repository root: python3 scripts/build-compliance-template.py
The source workbook's private JIL remarks are deliberately not distributed.
"""
import json
from pathlib import Path
import subprocess
from xml.sax.saxutils import escape
from zipfile import ZipFile, ZIP_DEFLATED

root = Path(__file__).resolve().parents[1]
requirements = json.loads(subprocess.check_output([
    'node', '--input-type=module', '-e',
    "import { COMPLIANCE_REQUIREMENTS as rows } from './src/Components/Investors/Financial/complianceRequirements.js'; console.log(JSON.stringify(rows));"
], cwd=root, text=True))
rows = [
    ['Disclosures under Regulation 46 of the LODR'],
    ['Complete document links and company review notes before publication. N/A entries are as supplied and require company confirmation.'],
    ['Particulars under Regulation 46 of SEBI (Listing Obligations and Disclosure Requirements) Regulations, 2015', 'Weblink', 'Company review notes'],
]
rows += [[f"({row.get('clause', row['id'])}) {row['text']}", 'N/A (as supplied)' if row.get('sourceNA') else '', ''] for row in requirements]
xml_rows = []
for i, row in enumerate(rows, 1):
    cells = ''.join(f'<c r="{chr(65 + j)}{i}" t="inlineStr" s="{1 if i in (1, 3) else 0}"><is><t>{escape(value)}</t></is></c>' for j, value in enumerate(row))
    xml_rows.append(f'<row r="{i}" ht="60" customHeight="1">{cells}</row>')
parts = {
    '[Content_Types].xml': '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>',
    '_rels/.rels': '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>',
    'xl/workbook.xml': '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Regulation 46" sheetId="1" r:id="rId1"/></sheets></workbook>',
    'xl/_rels/workbook.xml.rels': '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>',
    'xl/styles.xml': '<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment wrapText="1" vertical="top"/></xf><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment wrapText="1" vertical="top"/></xf></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>',
    'xl/worksheets/sheet1.xml': '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"><pane ySplit="3" topLeftCell="A4" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols><col min="1" max="1" width="100" customWidth="1"/><col min="2" max="2" width="45" customWidth="1"/><col min="3" max="3" width="50" customWidth="1"/></cols><sheetData>' + ''.join(xml_rows) + '</sheetData></worksheet>',
}
output = root / 'public/templates/regulation-46-compliance-template.xlsx'
output.parent.mkdir(parents=True, exist_ok=True)
with ZipFile(output, 'w', ZIP_DEFLATED) as archive:
    for name, content in parts.items():
        archive.writestr(name, '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' + content)
print(f'Generated {output.relative_to(root)}: {len(requirements)} requirement rows')
