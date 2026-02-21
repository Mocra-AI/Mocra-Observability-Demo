import os

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from mocra import ExtraCriterion, MocraError, VideoObservabilityApi
from pydantic import BaseModel

load_dotenv()

app = FastAPI(title="Mocra SDK Demo API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class CustomCriterion(BaseModel):
    name: str
    description: str


class AnalyzeRequest(BaseModel):
    video_url: str
    custom_criteria: list[CustomCriterion] = []
    ignore_criteria: list[str] = []


class CriterionResult(BaseModel):
    name: str
    score: float


class AnalyzeResponse(BaseModel):
    severity: float
    criteria: list[CriterionResult]


@app.get("/health")
def health():
    return {"status": "ok"}


@app.post("/analyze", response_model=AnalyzeResponse)
def analyze_video(body: AnalyzeRequest):
    api_key = os.getenv("MOCRA_API_KEY")
    if not api_key:
        raise HTTPException(status_code=500, detail="MOCRA_API_KEY is not configured")

    extra = [
        ExtraCriterion(
            criterion_name=c.name,
            criterion_description=c.description,
        )
        for c in body.custom_criteria
    ]

    try:
        with VideoObservabilityApi(api_key) as api:
            result = api.score_video(
                video_url=body.video_url,
                extra_criteria=extra if extra else None,
                ignore_criteria=body.ignore_criteria if body.ignore_criteria else None,
            )
    except MocraError as e:
        raise HTTPException(status_code=e.status_code or 502, detail=e.message)
    except Exception as e:
        raise HTTPException(status_code=502, detail=str(e))

    return AnalyzeResponse(
        severity=result.severity,
        criteria=[CriterionResult(name=c.name, score=c.score) for c in result.criteria],
    )
