"""Modals QA: shorten long basic sentences, replace rare words, rewrite one duplicate (2026-12-01)."""
import json, glob, sys

NEW = {
 "MV-S03-001": "Next year I ___ drive a car. Now I am too young.",
 "MV-S03-005": "I am busy now, but I ___ help you tomorrow.",
 "MV-S04-003": "Most birds ___ fly, but a few cannot.",
 "MV-S04-007": "Dogs ___ hear sounds that we cannot hear.",
 "MV-S05-012": "Our teacher says we ___ use dictionaries, so I will bring mine.",
 "MV-S10-010": "Mum was out all day, so she ___ cooked this lunch.",
 "MV-S10-013": "Tim was in the park at noon, so he ___ been at school.",
 "MV-S10-014": "I do not know who broke the cup. It ___ been the cat.",
 "MV-S10-016": "Lisa has never been to Spain, so she ___ been there last year.",
 "MV-S12-002": "Next month I ___ get up at six. My new job starts early.",
 "MV-S12-011": "Next week we ___ finish the project. We are busy.",
 "MV-S12-012": "Last night my phone was dead, so I ___ call you.",
 "MV-S13-006": "You were very rude to him. You ___ said sorry.",
 "MV-S18-004": "Soldiers ___ follow orders. That is how the army works.",
 "MV-S21-003": "Students ___ use phones in this exam. It is forbidden.",
 "MV-S21-004": "Dogs ___ enter the shop. It is a shop rule.",
 "MV-S23-001": "My sister ___ stay up until ten now. She is twelve.",
 "MV-S26-003": "She ___ not eat meat. She prefers fish.",
}
changed = 0
for f in sorted(glob.glob("data/exercises/part-*.json")):
    data = json.load(open(f)); dirty = False
    for d in data:
        i = d.get("id")
        if i in NEW and not d.get("retired"):
            old_prompt, old_text = d["prompt"], d.get("answer_text", "")
            ans = d["answer"]
            d["prompt"] = NEW[i]
            d["answer_text"] = NEW[i].replace("___", ans, 1)
            dirty = True; changed += 1
        if i == "MV-S26-020" and not d.get("retired"):
            d["prompt"] = "It is raining. You want to watch a film at home. Which sentence fits?"
            d["options"] = ["I would rather watching a film at home.", "I would better watch a film at home.",
                            "I would rather to watch a film at home.", "I would rather watch a film at home."]
            d["answer"] = d["answer_text"] = "I would rather watch a film at home."
            d["accepted_answers"] = [d["answer"]]
            d["correct_option_index"] = 3
            dirty = True; changed += 1
    if dirty:
        with open(f, "w", encoding="utf-8") as fh:
            json.dump(data, fh, ensure_ascii=False, indent=2)
            fh.write("\n")
print("changed", changed)
