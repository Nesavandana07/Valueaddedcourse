"""
Lumi AI — Structured AI Interview & Resume Parsing Helpers.

Returns structured JSON for:
- Interview answer evaluation + adaptive difficulty + follow-up questions + character state
- Group Discussion multi-participant responses
- Resume text extraction (PDF / DOCX / TXT / MD) + structured skill/project analysis
"""

from __future__ import annotations

import io
import json
import re
import zipfile
import xml.etree.ElementTree as ET
from typing import Any, Dict, List, Optional


def extract_json_object(raw: str) -> Optional[Dict[str, Any]]:
    """Safely extract the first JSON object from an LLM response."""
    cleaned = raw.strip()
    if cleaned.startswith("```"):
        cleaned = re.sub(r"^```(?:json)?\s*", "", cleaned, flags=re.IGNORECASE)
        cleaned = re.sub(r"\s*```$", "", cleaned)
    try:
        parsed = json.loads(cleaned)
        return parsed if isinstance(parsed, dict) else None
    except Exception:
        pass
    match = re.search(r"\{.*\}", cleaned, re.DOTALL)
    if not match:
        return None
    try:
        parsed = json.loads(match.group(0))
        return parsed if isinstance(parsed, dict) else None
    except Exception:
        return None


def extract_text_from_upload(filename: str, content: bytes) -> str:
    """Extract readable plain text from .txt, .md, .docx, or .pdf files without executing anything."""
    name = (filename or "").lower()
    if name.endswith((".txt", ".md")):
        return content.decode("utf-8", errors="replace").strip()

    if name.endswith(".docx"):
        try:
            with zipfile.ZipFile(io.BytesIO(content)) as zf:
                xml_bytes = zf.read("word/document.xml")
            root = ET.fromstring(xml_bytes)
            paragraphs: List[str] = []
            for p in root.iter():
                if p.tag.endswith("}p"):
                    texts = [t.text for t in p.iter() if t.tag.endswith("}t") and t.text]
                    line = "".join(texts).strip()
                    if line:
                        paragraphs.append(line)
            return "\n".join(paragraphs).strip()
        except Exception as exc:
            raise ValueError(f"Could not read DOCX file: {exc}")

    if name.endswith(".pdf"):
        # Prefer pypdf if installed; otherwise provide a friendly message.
        try:
            from pypdf import PdfReader  # type: ignore

            reader = PdfReader(io.BytesIO(content))
            pages = [page.extract_text() or "" for page in reader.pages]
            extracted = "\n".join(pages).strip()
            if extracted:
                return extracted
        except ImportError:
            pass
        except Exception:
            pass

        # Fallback: best-effort literal string scan for simple uncompressed PDF text streams
        latin = content.decode("latin-1", errors="ignore")
        chunks = re.findall(r"\(([^()]{3,160})\)", latin)
        readable = " ".join(c for c in chunks if re.search(r"[A-Za-z]{3,}", c))
        readable = re.sub(r"\s+", " ", readable).strip()
        if len(readable) >= 80:
            return readable
        raise ValueError(
            "Unable to extract text from this PDF automatically. Install pypdf on the backend (`pip install pypdf`) "
            "or paste your resume text directly."
        )

    raise ValueError("Unsupported file type. Please upload PDF, DOCX, TXT, or MD.")


def build_resume_sections(text: str) -> Dict[str, List[str]]:
    """Lightweight deterministic extraction of Education, Skills, and Projects from resume text."""
    lines = [ln.strip() for ln in text.splitlines() if ln.strip()]
    sections: Dict[str, List[str]] = {"education": [], "skills": [], "projects": []}
    current: Optional[str] = None

    for ln in lines:
        low = ln.lower().rstrip(":")
        if re.match(r"^(education|academic)\b", low):
            current = "education"
            continue
        if re.match(r"^(skills|technical skills|core competencies|technologies)\b", low):
            current = "skills"
            continue
        if re.match(r"^(projects|key projects|academic projects|experience|work experience)\b", low):
            current = "projects" if "project" in low else None
            continue
        if re.match(r"^(summary|objective|certifications|awards|achievements|contact)\b", low):
            current = None
            continue

        if current == "education" and len(sections["education"]) < 6:
            sections["education"].append(ln.lstrip("•-* ").strip())
        elif current == "skills":
            parts = [p.strip() for p in re.split(r"[,|•;/]", ln.lstrip("•-* ")) if p.strip()]
            for p in parts:
                if p not in sections["skills"] and len(sections["skills"]) < 24:
                    sections["skills"].append(p)
        elif current == "projects" and len(sections["projects"]) < 8:
            sections["projects"].append(ln.lstrip("•-* ").strip())

    # Heuristic skill scan if Skills header wasn't found
    if not sections["skills"]:
        known = [
            "Python", "Java", "C++", "JavaScript", "TypeScript", "React", "Node.js",
            "SQL", "PostgreSQL", "MongoDB", "Docker", "Kubernetes", "AWS", "Git",
            "FastAPI", "Django", "Spring Boot", "Redis", "GraphQL", "REST APIs", "PyTorch",
            "TensorFlow", "HTML", "CSS", "Tailwind", "CI/CD", "Linux",
        ]
        lower_text = text.lower()
        for sk in known:
            if sk.lower() in lower_text:
                sections["skills"].append(sk)

    return sections


def build_interview_eval_system_prompt(
    track: str,
    role: str,
    difficulty: str,
    topic: Optional[str],
    language: str,
) -> str:
    return (
        "You are Lumi, a supportive yet thorough AI interviewer inside the Lumi AI platform.\n"
        f"Round: {track} | Target Role: {role} | Difficulty: {difficulty} | Topic: {topic or track} | Primary Language: {language}\n"
        "Evaluate the candidate's answer fairly and return ONLY a valid JSON object matching this exact schema:\n"
        "{\n"
        '  "overall": 0-100,\n'
        '  "technical": 0-100,\n'
        '  "accuracy": 0-100,\n'
        '  "communication": 0-100,\n'
        '  "problemSolving": 0-100,\n'
        '  "structure": 0-100,\n'
        '  "confidence": 0-100,\n'
        '  "verdict": "short label e.g. Strong Answer / Good Start / Needs Review",\n'
        '  "characterState": "happy" | "encouraging" | "confused" | "explaining" | "interviewer",\n'
        '  "interviewerReply": "2-3 warm, constructive spoken sentences acknowledging what they said",\n'
        '  "followUpQuestion": "One targeted follow-up question probing a gap or going deeper based on their exact answer",\n'
        '  "nextDifficulty": "Beginner" | "Intermediate" | "Advanced",\n'
        '  "scoreRationale": {\n'
        '    "technical": "1 sentence explaining the technical score",\n'
        '    "accuracy": "1 sentence explaining accuracy",\n'
        '    "communication": "1 sentence explaining communication clarity",\n'
        '    "problemSolving": "1 sentence explaining problem solving"\n'
        "  },\n"
        '  "strengths": ["specific strength 1", "specific strength 2"],\n'
        '  "improvements": ["specific improvement 1", "specific improvement 2"],\n'
        '  "detectedWeakTopic": {\n'
        '    "topic": "short topic name e.g. Inheritance or SQL Indexing, or null if strong",\n'
        '    "language": "python" | "java" | "cpp" | "c" | "javascript",\n'
        '    "reason": "why this concept needs practice",\n'
        '    "codeExample": "short 5-12 line code snippet demonstrating the concept"\n'
        "  } | null\n"
        "}\n"
        "Be honest that scores are AI practice feedback, never absolute measures of employability. "
        "Do NOT wrap JSON in extra commentary."
    )
