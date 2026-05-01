"""
Stage 3 — Render Agent
───────────────────────
Converts a StructuredCV into a PDF using WeasyPrint.
Supports three templates: modern | minimal | classic
Returns base64-encoded PDF bytes.
"""

import base64
from html import escape
from typing import Literal
from urllib.parse import urlparse
from models import StructuredCV

TemplateChoice = Literal["modern", "minimal", "classic"]

try:
    from weasyprint import HTML
    HAS_WEASYPRINT = True
except OSError:
    HAS_WEASYPRINT = False


# ─── Shared Helpers ──────────────────────────────────────────────────────────

def _text(value: object) -> str:
    return escape(str(value or ""), quote=True)


def _href(value: str | None) -> str | None:
    if not value:
        return None
    candidate = value.strip()
    parsed = urlparse(candidate)
    if not parsed.scheme:
        candidate = f"https://{candidate}"
        parsed = urlparse(candidate)
    if parsed.scheme not in {"http", "https", "mailto"}:
        return None
    return escape(candidate, quote=True)


def _skills_html(skills: list[str]) -> str:
    return "".join(f'<span class="skill-tag">{_text(s)}</span>' for s in skills)


def _tech_tags(tech: list[str]) -> str:
    if not tech:
        return ""
    return '<div class="tech-tags">' + "".join(f'<span>{_text(t)}</span>' for t in tech) + "</div>"


def _contact_line(cv: StructuredCV) -> str:
    parts = []
    if cv.email:
        email = _text(cv.email)
        href = _href(f"mailto:{cv.email}")
        parts.append(f'<a href="{href}">{email}</a>' if href else email)
    if cv.phone:
        parts.append(_text(cv.phone))
    if cv.location:
        parts.append(_text(cv.location))
    if cv.linkedin:
        href = _href(cv.linkedin)
        if href:
            parts.append(f'<a href="{href}">LinkedIn</a>')
    if cv.github:
        href = _href(cv.github)
        if href:
            parts.append(f'<a href="{href}">GitHub</a>')
    if cv.website:
        href = _href(cv.website)
        parts.append(f'<a href="{href}">{_text(cv.website)}</a>' if href else _text(cv.website))
    return " &nbsp;|&nbsp; ".join(parts)


def _work_html(cv: StructuredCV) -> str:
    html = ""
    for exp in cv.work_experience:
        bullets = "".join(f"<li>{_text(b)}</li>" for b in exp.bullets)
        html += f"""
        <div class="entry">
          <div class="entry-header">
            <span class="entry-title">{_text(exp.title)}</span>
            <span class="entry-date">{_text(exp.start_date)} - {_text(exp.end_date)}</span>
          </div>
          <div class="entry-subtitle">{_text(exp.company)}</div>
          <ul>{bullets}</ul>
        </div>
        """
    return html


def _edu_html(cv: StructuredCV) -> str:
    html = ""
    for edu in cv.education:
        gpa = f" &nbsp;|&nbsp; GPA: {_text(edu.gpa)}" if edu.gpa else ""
        dates = ""
        if edu.start_date or edu.end_date:
            dates = f"{_text(edu.start_date)} - {_text(edu.end_date or 'Present')}"
        html += f"""
        <div class="entry">
          <div class="entry-header">
            <span class="entry-title">{_text(edu.degree)} in {_text(edu.field)}</span>
            <span class="entry-date">{dates}</span>
          </div>
          <div class="entry-subtitle">{_text(edu.institution)}{gpa}</div>
        </div>
        """
    return html


def _projects_html(cv: StructuredCV) -> str:
    html = ""
    for proj in cv.projects:
        href = _href(proj.url)
        name = f'<a href="{href}">{_text(proj.name)}</a>' if href else _text(proj.name)
        html += f"""
        <div class="entry">
          <div class="entry-header">
            <span class="entry-title">{name}</span>
          </div>
          <p class="proj-desc">{_text(proj.description)}</p>
          {_tech_tags(proj.tech_stack)}
        </div>
        """
    return html


def _certs_html(cv: StructuredCV) -> str:
    if not cv.certifications:
        return ""
    items = "".join(f"<li>{_text(c)}</li>" for c in cv.certifications)
    return f"<ul>{items}</ul>"


def _languages_inline(languages: list[str]) -> str:
    return " &nbsp;|&nbsp; ".join(_text(language) for language in languages)


# ─── Template: Modern ────────────────────────────────────────────────────────

def _render_modern(cv: StructuredCV) -> str:
    return f"""
<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600&family=DM+Serif+Display&display=swap');

  * {{ margin: 0; padding: 0; box-sizing: border-box; }}
  body {{
    font-family: 'DM Sans', sans-serif;
    font-size: 10pt;
    color: #1a1a2e;
    background: white;
    line-height: 1.5;
  }}
  a {{ color: #4361ee; text-decoration: none; }}

  /* Header */
  .header {{
    background: #1a1a2e;
    color: white;
    padding: 28px 36px 24px;
  }}
  .header h1 {{
    font-family: 'DM Serif Display', serif;
    font-size: 26pt;
    font-weight: 400;
    letter-spacing: -0.5px;
    margin-bottom: 6px;
  }}
  .header .contact {{
    font-size: 8.5pt;
    opacity: 0.8;
    line-height: 1.8;
  }}
  .header .contact a {{ color: #a8d8ea; }}

  /* Layout */
  .body {{ display: flex; gap: 0; }}
  .sidebar {{
    width: 200px;
    min-width: 200px;
    background: #f4f6ff;
    padding: 24px 20px;
    border-right: 1px solid #e0e4f7;
  }}
  .main {{
    flex: 1;
    padding: 24px 28px;
  }}

  /* Sections */
  .section {{ margin-bottom: 20px; }}
  .section-title {{
    font-size: 7pt;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 1.5px;
    color: #4361ee;
    margin-bottom: 10px;
    padding-bottom: 4px;
    border-bottom: 1.5px solid #4361ee;
  }}

  /* Summary */
  .summary {{ font-size: 9.5pt; color: #444; line-height: 1.6; }}

  /* Skills */
  .skill-tag {{
    display: inline-block;
    background: white;
    border: 1px solid #c5cef5;
    color: #2d3a8c;
    font-size: 7.5pt;
    padding: 2px 7px;
    border-radius: 3px;
    margin: 2px 2px 2px 0;
  }}

  /* Entries */
  .entry {{ margin-bottom: 14px; }}
  .entry-header {{
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    margin-bottom: 1px;
  }}
  .entry-title {{ font-weight: 600; font-size: 9.5pt; }}
  .entry-date {{ font-size: 8pt; color: #666; white-space: nowrap; margin-left: 8px; }}
  .entry-subtitle {{ font-size: 8.5pt; color: #4361ee; margin-bottom: 5px; }}
  ul {{ padding-left: 14px; }}
  ul li {{ font-size: 9pt; margin-bottom: 3px; color: #333; }}
  .proj-desc {{ font-size: 9pt; color: #444; margin: 4px 0; }}
  .tech-tags span {{
    display: inline-block;
    background: #e8ecff;
    color: #2d3a8c;
    font-size: 7pt;
    padding: 1px 6px;
    border-radius: 2px;
    margin: 2px 2px 0 0;
  }}

  /* Sidebar lists */
  .sidebar-list {{ list-style: none; padding: 0; }}
  .sidebar-list li {{
    font-size: 8.5pt;
    color: #333;
    padding: 2px 0;
    border-bottom: 1px solid #e0e4f7;
  }}
</style>
</head>
<body>

<div class="header">
  <h1>{_text(cv.full_name)}</h1>
  <div class="contact">{_contact_line(cv)}</div>
</div>

<div class="body">
  <div class="sidebar">
    <div class="section">
      <div class="section-title">Skills</div>
      {_skills_html(cv.skills)}
    </div>

    {"<div class='section'><div class='section-title'>Education</div>" + _edu_html(cv) + "</div>" if cv.education else ""}
    {"<div class='section'><div class='section-title'>Certifications</div>" + _certs_html(cv) + "</div>" if cv.certifications else ""}
    {"<div class='section'><div class='section-title'>Languages</div><ul class=\"sidebar-list\">" + "".join(f"<li>{_text(l)}</li>" for l in cv.languages) + "</ul></div>" if cv.languages else ""}
  </div>

  <div class="main">
    {"<div class='section'><div class='section-title'>Profile</div><p class='summary'>" + _text(cv.summary) + "</p></div>" if cv.summary else ""}

    {"<div class='section'><div class='section-title'>Experience</div>" + _work_html(cv) + "</div>" if cv.work_experience else ""}

    {"<div class='section'><div class='section-title'>Projects</div>" + _projects_html(cv) + "</div>" if cv.projects else ""}
  </div>
</div>

</body>
</html>
"""


# ─── Template: Minimal ───────────────────────────────────────────────────────

def _render_minimal(cv: StructuredCV) -> str:
    return f"""
<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
  @import url('https://fonts.googleapis.com/css2?family=EB+Garamond:ital,wght@0,400;0,600;1,400&family=Jost:wght@300;400;500&display=swap');

  * {{ margin: 0; padding: 0; box-sizing: border-box; }}
  body {{
    font-family: 'Jost', sans-serif;
    font-size: 10pt;
    color: #222;
    background: white;
    line-height: 1.55;
    padding: 40px 52px;
  }}
  a {{ color: #222; text-decoration: underline; }}

  .header {{ margin-bottom: 24px; border-bottom: 2px solid #222; padding-bottom: 16px; }}
  .header h1 {{
    font-family: 'EB Garamond', serif;
    font-size: 28pt;
    font-weight: 600;
    letter-spacing: -0.5px;
    margin-bottom: 6px;
  }}
  .contact {{ font-size: 8.5pt; color: #555; font-weight: 300; }}

  .section {{ margin-bottom: 18px; }}
  .section-title {{
    font-size: 7pt;
    font-weight: 500;
    text-transform: uppercase;
    letter-spacing: 2px;
    color: #888;
    margin-bottom: 10px;
  }}

  .summary {{ font-family: 'EB Garamond', serif; font-size: 11pt; color: #333; font-style: italic; }}

  .skill-tag {{
    display: inline-block;
    font-size: 8pt;
    color: #333;
    margin-right: 12px;
    font-weight: 300;
  }}

  .entry {{ margin-bottom: 14px; }}
  .entry-header {{ display: flex; justify-content: space-between; align-items: baseline; }}
  .entry-title {{ font-weight: 500; font-size: 10pt; }}
  .entry-date {{ font-size: 8pt; color: #888; }}
  .entry-subtitle {{ font-size: 8.5pt; color: #666; margin-bottom: 5px; font-weight: 300; }}
  ul {{ padding-left: 14px; }}
  ul li {{ font-size: 9pt; margin-bottom: 3px; font-weight: 300; }}
  .proj-desc {{ font-size: 9pt; font-weight: 300; margin: 4px 0; }}
  .tech-tags span {{
    font-size: 7.5pt;
    color: #555;
    margin-right: 8px;
    font-weight: 300;
  }}

  hr {{ border: none; border-top: 1px solid #ddd; margin: 4px 0 12px; }}
</style>
</head>
<body>

<div class="header">
  <h1>{_text(cv.full_name)}</h1>
  <div class="contact">{_contact_line(cv)}</div>
</div>

{"<div class='section'><p class='summary'>" + _text(cv.summary) + "</p></div><hr>" if cv.summary else ""}

<div class="section">
  <div class="section-title">Skills</div>
  {_skills_html(cv.skills)}
</div>
<hr>

{"<div class='section'><div class='section-title'>Experience</div>" + _work_html(cv) + "</div><hr>" if cv.work_experience else ""}

{"<div class='section'><div class='section-title'>Education</div>" + _edu_html(cv) + "</div><hr>" if cv.education else ""}

{"<div class='section'><div class='section-title'>Projects</div>" + _projects_html(cv) + "</div>" if cv.projects else ""}

{"<div class='section'><div class='section-title'>Certifications</div>" + _certs_html(cv) + "</div>" if cv.certifications else ""}

</body>
</html>
"""


# ─── Template: Classic ───────────────────────────────────────────────────────

def _render_classic(cv: StructuredCV) -> str:
    return f"""
<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
  @import url('https://fonts.googleapis.com/css2?family=Lora:ital,wght@0,400;0,700;1,400&family=Source+Sans+3:wght@300;400;600&display=swap');

  * {{ margin: 0; padding: 0; box-sizing: border-box; }}
  body {{
    font-family: 'Source Sans 3', sans-serif;
    font-size: 10pt;
    color: #1c1c1c;
    background: white;
    line-height: 1.55;
    padding: 36px 48px;
  }}
  a {{ color: #8b0000; text-decoration: none; }}

  .header {{ text-align: center; margin-bottom: 20px; padding-bottom: 16px; border-bottom: 2.5px double #8b0000; }}
  .header h1 {{
    font-family: 'Lora', serif;
    font-size: 24pt;
    font-weight: 700;
    letter-spacing: 1px;
    text-transform: uppercase;
    margin-bottom: 6px;
  }}
  .contact {{ font-size: 8.5pt; color: #555; }}

  .section {{ margin-bottom: 16px; }}
  .section-title {{
    font-family: 'Lora', serif;
    font-size: 11pt;
    font-weight: 700;
    color: #8b0000;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    border-bottom: 1px solid #8b0000;
    padding-bottom: 3px;
    margin-bottom: 10px;
  }}

  .summary {{ font-size: 9.5pt; color: #333; text-align: justify; }}

  .skill-tag {{
    display: inline-block;
    font-size: 8.5pt;
    color: #333;
    margin-right: 10px;
    padding-right: 10px;
    border-right: 1px solid #ccc;
  }}
  .skill-tag:last-child {{ border-right: none; }}

  .entry {{ margin-bottom: 12px; }}
  .entry-header {{ display: flex; justify-content: space-between; align-items: baseline; }}
  .entry-title {{ font-weight: 600; font-size: 10pt; }}
  .entry-date {{ font-size: 8pt; color: #666; font-style: italic; }}
  .entry-subtitle {{ font-size: 9pt; color: #8b0000; font-style: italic; margin-bottom: 5px; }}
  ul {{ padding-left: 16px; }}
  ul li {{ font-size: 9pt; margin-bottom: 3px; }}
  .proj-desc {{ font-size: 9pt; color: #333; margin: 4px 0; }}
  .tech-tags span {{
    font-size: 7.5pt;
    color: #666;
    font-style: italic;
    margin-right: 6px;
  }}
</style>
</head>
<body>

<div class="header">
  <h1>{_text(cv.full_name)}</h1>
  <div class="contact">{_contact_line(cv)}</div>
</div>

{"<div class='section'><div class='section-title'>Professional Summary</div><p class='summary'>" + _text(cv.summary) + "</p></div>" if cv.summary else ""}

<div class="section">
  <div class="section-title">Core Competencies</div>
  {_skills_html(cv.skills)}
</div>

{"<div class='section'><div class='section-title'>Professional Experience</div>" + _work_html(cv) + "</div>" if cv.work_experience else ""}

{"<div class='section'><div class='section-title'>Education</div>" + _edu_html(cv) + "</div>" if cv.education else ""}

{"<div class='section'><div class='section-title'>Projects</div>" + _projects_html(cv) + "</div>" if cv.projects else ""}

{"<div class='section'><div class='section-title'>Certifications</div>" + _certs_html(cv) + "</div>" if cv.certifications else ""}

{"<div class='section'><div class='section-title'>Languages</div><p>" + " &nbsp;·&nbsp; ".join(cv.languages) + "</p></div>" if cv.languages else ""}

</body>
</html>
"""


# ─── Public Interface ─────────────────────────────────────────────────────────

TEMPLATE_RENDERERS = {
    "modern": _render_modern,
    "minimal": _render_minimal,
    "classic": _render_classic,
}


def run_render_agent(cv: StructuredCV, template: TemplateChoice) -> str:
    """
    Renders StructuredCV to PDF and returns base64-encoded string.
    Falls back to HTML if WeasyPrint is not available.
    """
    renderer = TEMPLATE_RENDERERS.get(template, _render_modern)
    html_content = renderer(cv)

    if not HAS_WEASYPRINT:
        # Return HTML as base64 when WeasyPrint is unavailable
        return base64.b64encode(html_content.encode("utf-8")).decode("utf-8")

    pdf_bytes = HTML(string=html_content).write_pdf()
    return base64.b64encode(pdf_bytes).decode("utf-8")
