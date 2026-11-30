"""Remove repeated complete multiple-choice questions, preserving source formatting.

Questions with the same stem but different answer options are distinct variants.
Only repo-owned exam banks are edited; no external source project is opened.
"""
from __future__ import annotations

import argparse
import json
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]
FILES = ('grade10-exams.js', 'grade11-exams.js', 'thao-truong.html')


def normalized(value: str) -> str:
    text = re.sub(r'^câu\s*\d+\s*[.:)]\s*', '', str(value or '').strip(), flags=re.I)
    return re.sub(r'\s+', ' ', text.casefold()).strip()


def deduplicate(text: str) -> tuple[str, int]:
    decoder = json.JSONDecoder()
    removals: list[tuple[int, int]] = []
    for match in re.finditer(r'"part1"\s*:\s*\[', text):
        position = match.end()
        previous_end = position
        seen: dict[tuple, str] = {}
        while True:
            while text[position].isspace() or text[position] == ',':
                position += 1
            if text[position] == ']':
                break
            question, end = decoder.raw_decode(text, position)
            options = question.get('options') or []
            key = (normalized(question.get('q') or question.get('question')), tuple(sorted(normalized(opt) for opt in options)))
            answer = question.get('ans', question.get('answer'))
            correct = normalized(options[answer]) if isinstance(answer, int) and 0 <= answer < len(options) else str(answer)
            if key in seen:
                if seen[key] != correct:
                    raise ValueError(f'Conflicting answers for repeated question: {key[0]}')
                removals.append((previous_end, end))
            else:
                seen[key] = correct
            previous_end = end
            position = end
    for start, end in reversed(removals):
        text = text[:start] + text[end:]
    return text, len(removals)


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--write', action='store_true', help='Apply removals to repo exam banks.')
    args = parser.parse_args()
    total = 0
    for name in FILES:
        path = ROOT / name
        with path.open(encoding='utf-8', newline='') as stream:
            source = stream.read()
        updated, count = deduplicate(source)
        if args.write and count:
            with path.open('w', encoding='utf-8', newline='') as stream:
                stream.write(updated)
        total += count
        print(f'{name}: {count} complete duplicate questions {"removed" if args.write else "found"}')
    return 0 if args.write or total == 0 else 1


if __name__ == '__main__':
    raise SystemExit(main())
