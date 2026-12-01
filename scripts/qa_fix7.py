"""Modals QA round 2 (2026-12-01): duplicates, off-pool distractors, rare word, shorter T02, mini-text levels."""
import json, glob, sys

def S(s, ans):  # sentence with blank filled
    return s.replace("___", ans, 1)

EDIT = {
 "MV-S09-045": dict(prompt="Your friend says she can run ten kilometres in twenty minutes. You do not believe it. Which sentence fits?",
    options=["She can't be that fast.", "She needn't be that fast.", "She must be that fast.", "She mustn't be that fast."], idx=0),
 "MV-S12-028": dict(options=["Tomorrow Tom will be able come.", "Tomorrow Tom will able to come.", "Tomorrow Tom will can come.", "Tomorrow Tom will be able to come."], idx=3),
 "MV-S18-022": dict(options=["We must to leave now.", "We must leave now.", "We musts leave now.", "We must leaving now."], idx=1),
 "MV-S26-015": dict(options=["She would rather stays at home.", "She would rather staying at home.", "She would rather to stay at home.", "She would rather stay at home."], idx=3),
 "MV-S29-025": dict(options=["I would liking some tea, please.", "I would like some tea, please.", "I woulds like some tea, please.", "I would to like some tea, please."], idx=1),
 "MV-S04-025": dict(options=["My brother is can swim very fast.", "My brother can swims very fast.", "My brother can swim very fast.", "My brother cans swim very fast."], idx=2),
}
PROMPT = {
 "MV-S10-013": "Tim was in the park, so he ___ been at school.",
 "MV-S10-016": "Lisa has never been to Spain, so she ___ been there.",
 "MV-S00-T02": "Kate is waiting at the airport for her friend Lena. Lena is not answering her phone. “She ___ be waiting for her bag,” Kate thinks. Then a message arrives: “Sorry, I have lost my bag!” “Oh no! You ___ tell the airport office now,” Kate writes. “Shall I come with you?” “No, you ___ come. I can manage.”",
}
OPT_REPL = {  # id -> {old option: new option}  (distractors outside the sub-point pool)
 "MV-S10-005": {"ought to have": "might have"},
 "MV-S13-004": {"can't have": "must have", "mustn't have": "shouldn't have"},
}
LEVELS = json.load(open(sys.argv[1])) if len(sys.argv) > 1 else {}  # id -> new level
n = 0
for f in sorted(glob.glob("data/exercises/part-*.json")):
    data = json.load(open(f)); dirty = False
    for d in data:
        i = d.get("id")
        if d.get("retired") or not str(i).startswith("MV-"):
            continue
        if i in EDIT:
            e = EDIT[i]
            if "prompt" in e: d["prompt"] = e["prompt"]
            d["options"] = e["options"]; d["correct_option_index"] = e["idx"]
            d["answer"] = d["answer_text"] = e["options"][e["idx"]]
            d["accepted_answers"] = [d["answer"]]
            if "accepted_option_indices" in d: d["accepted_option_indices"] = [e["idx"]]
            dirty = True; n += 1
        if i in OPT_REPL:
            for key in ("options", "modal_options"):
                if key in d:
                    d[key] = [OPT_REPL[i].get(o, o) for o in d[key]]
            dirty = True; n += 1
        if i in PROMPT:
            d["prompt"] = PROMPT[i]
            if d["type"] == "context_cloze":
                ans = [b["answer"] for b in d["blanks"]]
                t = PROMPT[i]
                for a in ans: t = t.replace("___", a, 1)
                d["answer_text"] = t
            else:
                d["answer_text"] = PROMPT[i].replace("___", d["answer"], 1)
            dirty = True; n += 1
        if i in LEVELS and d.get("level") != LEVELS[i]:
            d["level"] = LEVELS[i]; dirty = True; n += 1
    if dirty:
        with open(f, "w", encoding="utf-8") as fh:
            json.dump(data, fh, ensure_ascii=False, indent=2); fh.write("\n")
print("edits", n)
