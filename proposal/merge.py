"""Merge cover (page 0) + body -> final proposal PDF, normalized to A4."""
from pypdf import PdfReader, PdfWriter

A4_W, A4_H = 595.28, 841.89


def normalize_page_to_a4(page):
    box = page.mediabox
    w, h = float(box.width), float(box.height)
    if abs(w - A4_W) > 0.5 or abs(h - A4_H) > 0.5:
        page.scale_to(A4_W, A4_H)
    return page


writer = PdfWriter()
cover_page = PdfReader('cover.pdf').pages[0]
writer.add_page(normalize_page_to_a4(cover_page))
for page in PdfReader('body.pdf').pages:
    writer.add_page(normalize_page_to_a4(page))
writer.add_metadata({
    '/Title': 'Ark Haulers TMS - Operations Platform Proposal for PA Transport LLC',
    '/Author': 'Faisal Arslan Khan',
    '/Creator': 'Z.ai',
    '/Subject': 'Business proposal: Ark Haulers TMS adoption for PA Transport LLC and PA Logistics SVC',
})
with open('Ark-Haulers-PA-Transport-Proposal.pdf', 'wb') as f:
    writer.write(f)
print('merged: Ark-Haulers-PA-Transport-Proposal.pdf, pages =', 1 + len(PdfReader('body.pdf').pages))
