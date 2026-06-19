#!/usr/bin/env python3
"""Generate a single self-contained, page-by-page narrative HTML deck for the
Evidence Desk prototype, with all screenshots inlined as base64 data URIs.
Output: Desktop/Evidence-Desk-Walkthrough.html
"""
import base64, os, html

HERE = os.path.dirname(os.path.abspath(__file__))
IMG = os.path.join(HERE, "images")
OUT = os.path.join(os.path.expanduser("~"), "Desktop", "Evidence-Desk-Walkthrough.html")

def data_uri(name):
    with open(os.path.join(IMG, name), "rb") as f:
        b64 = base64.b64encode(f.read()).decode("ascii")
    return f"data:image/png;base64,{b64}"

# Each content page: (kicker, headline, narration, image, caption)
PAGES = [
    ("The problem", "An appeal that finally reaches a human.",
     "When a creator is wrongly demonetized and appeals, today a machine denies it in seconds — and no human ever looks. The Evidence Desk changes that. Every open appeal lands in one queue, in front of a named reviewer, sorted by risk first and then by how confident the AI is in its own recommendation — so judgment goes where it matters most.",
     "ed-queue.png", "The appeal queue — three live cases, each with confidence, risk, routing, and an AI-proposed call."),

    ("Case 1 · Uphold", "TrendRipper — the AI is confident, but a human still confirms.",
     "First, TrendRipper. The AI is 93% confident this is a genuine violation — re-uploaded, mass-produced content. But high confidence never means automatic action. The reviewer opens the dossier, reads the assembled evidence, and confirms the call themselves before it stands. The system proposes; a person decides. This is what keeps it honest — judgment, not rubber-stamping.",
     "ed-trendripper.png", "A-2317 · high confidence → fast lane, with a senior spot-check. The reviewer makes the final call."),

    ("Case 2 · Escalate", "DailyClips Digest — when confidence is low, it goes to a specialist.",
     "DailyClips Digest is the hard one. The originality signals conflict, there’s an unresolved fair-use question, and the AI’s confidence sits at just 52% — below the bar for a quick decision. So the system doesn’t force an answer. It escalates the case to a senior specialist, with the context attached. This is the core idea: confidence decides who handles a case. Low confidence always routes to a human with more authority — never to a guess.",
     "ed-dailyclips.png", "A-2304 · 0.52 confidence, conflicting signals → routed to a Tier-2 specialist for deeper review."),

    ("Reviewer well-being", "Sensitive media stays shielded by default.",
     "Throughout, flagged media is blurred and grayscaled to protect reviewer well-being. Exposure is the exception, not the norm — a reviewer reveals it deliberately, and every reveal is logged.",
     "ed-shield.png", "The well-being shield on DailyClips Digest — media blurred until a logged, deliberate reveal."),

    ("Case 3 · Overturn (1/3)", "Pip & Clay Studio — the case the old system got wrong.",
     "The third case is a real creator wrongly flagged. Pip & Clay Studio — a nine-year channel with zero valid strikes — was auto-flagged as mass-produced and inauthentic. But the evidence tells the real story: a 95% raw-footage match, high frame-by-frame variance, and a single-narrator voiceprint across the whole catalogue — the fingerprints of genuine, hand-made stop-motion. Every claim in the AI summary is cited back to its source.",
     "ed-dossier.png", "The dossier — AI-assembled summary with footnoted citations, originality signals, and the creator’s appeal."),

    ("Case 3 · Overturn (2/3)", "The AI proposes. The reviewer decides.",
     "The recommendation, its confidence, the reasoning, and comparable past cases sit side by side. The reviewer overturns the flag — and a one-line rationale is required and written to the decision log every time. Nothing is decided silently.",
     "ed-decision.png", "The decision panel — AI proposes Overturn; the reviewer confirms and logs a rationale."),

    ("Case 3 · Overturn (3/3)", "A human-signed reply — never a form letter.",
     "Instead of a form letter, the creator gets a warm, plain-English reply. The AI drafts it, but the reviewer must read or edit it before it can be sent — and it goes out signed by a named person, not “the system.” Monetization is restored in minutes, not weeks.",
     "ed-composer.png", "The reply composer — AI drafts, a named reviewer reads, signs, and sends."),

    ("Closing the loop", "Every decision teaches the system.",
     "Resolving a case isn’t the end. The reviewer tags the pattern behind the mistake and proposes a rule — with human sign-off — so the next hundred creators caught by the same false positive are never wrongly flagged in the first place. One overturned case is projected to shrink the future queue by ~18%.",
     "ed-handback.png", "The handback — “turn the mistake into a rule”: tag the pattern, propose a fix, shrink the queue."),

    ("Accountability", "Auditable, calibrated, and human-led.",
     "A live view of the session: decisions made, agreement with the AI, the disposition breakdown, and well-being reveals — next to the decision-rights map showing which tier handles a case at each confidence level. Every decision logs the reviewer, the rationale, and whether it matched the AI; disagreement feeds QA.",
     "ed-insights.png", "Insights — the decision-rights map: AI sorts & proposes, people decide, confidence decides who."),
]

def esc(s):
    return html.escape(s, quote=True)

cover = """
  <section class="page cover">
    <div class="cover-inner">
      <div class="badge"><span class="logo"></span><span class="brand">Eviden<span class="red">ce&nbsp;Desk</span></span></div>
      <p class="kicker">Prototype walkthrough · Creator Appeals · Trust &amp; Safety</p>
      <h1>The reviewer console that puts a human back in the loop.</h1>
      <p class="lede">A working prototype for wrongly-flagged creators. It assembles each case so a reviewer can decide in minutes — overturning false positives, escalating the genuinely hard calls, and turning every mistake into a rule.</p>
      <p class="thesis">AI sorts and proposes. People decide. Confidence decides who.</p>
      <p class="scrollcue">Scroll to walk through it &#8595;</p>
    </div>
  </section>
"""

page_tpl = """
  <section class="page">
    <div class="grid">
      <div class="col text">
        <div class="num">{num:02d}</div>
        <p class="kicker">{kicker}</p>
        <h2>{headline}</h2>
        <p class="narr">{narration}</p>
      </div>
      <div class="col shotcol">
        <figure class="shot"><img src="{uri}" alt="{kicker}" /></figure>
        <p class="cap">{caption}</p>
      </div>
    </div>
  </section>
"""

pages_html = cover
for i, (kicker, headline, narration, image, caption) in enumerate(PAGES, start=1):
    pages_html += page_tpl.format(
        num=i, kicker=esc(kicker), headline=esc(headline),
        narration=esc(narration), uri=data_uri(image), caption=esc(caption),
    )

DOC = """<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>Evidence Desk — Walkthrough</title>
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Roboto:wght@400;500;700;900&family=Roboto+Mono:wght@400;500&display=swap" rel="stylesheet" />
<style>
  :root{--accent:#ff2a2a;--accent-deep:#cc0000;--ink:#0f0f0f;--soft:#272727;--muted:#606060;--faint:#8b8b8b;--line:#e5e5e5;--page:#f7f7f5;}
  *{box-sizing:border-box;}
  html{scroll-snap-type:y mandatory;scroll-behavior:smooth;}
  body{margin:0;font-family:"Roboto",system-ui,sans-serif;color:var(--ink);background:var(--page);-webkit-font-smoothing:antialiased;}
  .page{min-height:100vh;scroll-snap-align:start;display:flex;align-items:center;padding:48px 6vw;border-bottom:1px solid var(--line);}
  .kicker{font-size:12px;font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:var(--accent-deep);margin:0 0 10px;}

  /* Cover */
  .cover{background:var(--ink);color:#fff;border-bottom:none;}
  .cover-inner{max-width:920px;margin:0 auto;}
  .badge{display:flex;align-items:center;gap:12px;margin-bottom:26px;}
  .logo{width:34px;height:24px;background:var(--accent);border-radius:7px;display:flex;align-items:center;justify-content:center;}
  .logo::after{content:"";border-left:11px solid #fff;border-top:7px solid transparent;border-bottom:7px solid transparent;margin-left:2px;}
  .brand{font-weight:900;font-size:22px;letter-spacing:-.01em;}
  .brand .red{color:var(--accent);}
  .cover .kicker{color:rgba(255,255,255,.55);}
  .cover h1{font-size:54px;line-height:1.04;font-weight:900;letter-spacing:-.025em;margin:14px 0 18px;max-width:14ch;}
  .cover .lede{font-size:19px;line-height:1.6;color:rgba(255,255,255,.78);max-width:680px;margin:0;}
  .cover .thesis{margin-top:30px;font-size:18px;font-weight:700;border-left:4px solid var(--accent);padding-left:16px;}
  .scrollcue{margin-top:44px;font-size:13px;letter-spacing:.12em;text-transform:uppercase;color:rgba(255,255,255,.45);font-family:"Roboto Mono",monospace;}

  /* Content pages */
  .grid{max-width:1180px;margin:0 auto;width:100%;display:grid;grid-template-columns:0.82fr 1.18fr;gap:54px;align-items:center;}
  .num{font-family:"Roboto Mono",monospace;font-size:14px;color:var(--faint);margin-bottom:14px;}
  h2{font-size:34px;line-height:1.1;font-weight:900;letter-spacing:-.015em;margin:0 0 18px;}
  .narr{font-size:17px;line-height:1.7;color:var(--soft);margin:0;}
  .shot{margin:0;border:1px solid var(--line);border-radius:16px;overflow:hidden;background:#fff;box-shadow:0 1px 2px rgba(15,15,15,.05),0 30px 70px -34px rgba(15,15,15,.45);}
  .shot img{display:block;width:100%;height:auto;}
  .cap{font-size:13px;color:var(--faint);font-style:italic;margin:12px 4px 0;}

  /* alternate sides for rhythm */
  .page:nth-of-type(even) .grid{grid-template-columns:1.18fr 0.82fr;}
  .page:nth-of-type(even) .text{order:2;}
  .page:nth-of-type(even) .shotcol{order:1;}

  @media(max-width:900px){
    .grid,.page:nth-of-type(even) .grid{grid-template-columns:1fr;gap:26px;}
    .page:nth-of-type(even) .text{order:1;}
    .page:nth-of-type(even) .shotcol{order:2;}
    .cover h1{font-size:36px;}
    h2{font-size:27px;}
    html{scroll-snap-type:none;}
    .page{min-height:auto;padding:46px 24px;}
  }
</style>
</head>
<body>
__PAGES__
</body>
</html>
"""

with open(OUT, "w", encoding="utf-8") as f:
    f.write(DOC.replace("__PAGES__", pages_html))

size = os.path.getsize(OUT) / (1024 * 1024)
print(f"Wrote {OUT}  ({size:.1f} MB, {len(PAGES)} content pages + cover)")
