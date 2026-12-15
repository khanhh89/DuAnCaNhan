from __future__ import annotations

from contextlib import asynccontextmanager
from typing import Annotated

from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware

from ocr_service import OcrService

ocr_service: OcrService | None = None


@asynccontextmanager
async def lifespan(_: FastAPI):
    global ocr_service
    ocr_service = OcrService()
    yield
    ocr_service = None


app = FastAPI(
    title="RepairHub AI Service",
    version="1.0.0",
    description="OCR and diagnostic assistance for device repair intake.",
    lifespan=lifespan,
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.post("/api/v1/ocr/serial")
async def extract_serial(image: Annotated[UploadFile, File(...)]) -> dict[str, object]:
    if image.content_type not in {"image/jpeg", "image/png", "image/webp"}:
        raise HTTPException(status_code=415, detail="Only JPEG, PNG, and WEBP images are supported.")

    content = await image.read(10 * 1024 * 1024 + 1)
    if not content:
        raise HTTPException(status_code=400, detail="The uploaded image is empty.")
    if len(content) > 10 * 1024 * 1024:
        raise HTTPException(status_code=413, detail="The image must be 10 MB or smaller.")

    try:
        if ocr_service is None:
            raise RuntimeError("OCR service is not initialized.")
        return ocr_service.extract_identifiers(content)
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail="OCR engine is unavailable.") from exc


@app.post("/api/v1/diagnosis/suggest")
async def suggest_diagnosis(payload: dict[str, str]) -> dict[str, list[str]]:
    symptom = payload.get("symptom", "").strip().lower()
    if not symptom:
        raise HTTPException(status_code=400, detail="A non-empty symptom is required.")

    rules = {
        ("sạc", "charge", "pin", "battery"): [
            "Kiểm tra tình trạng cáp, bộ sạc và cổng sạc.",
            "Đo điện áp pin và kiểm tra chu kỳ sạc trước khi đề xuất thay linh kiện.",
        ],
        ("màn hình", "display", "screen", "hiển thị"): [
            "Kiểm tra kính, cáp màn hình và dấu hiệu va đập hoặc vào nước.",
            "Thử màn hình với linh kiện kiểm tra tương thích trước khi báo giá.",
        ],
        ("âm thanh", "loa", "micro", "speaker", "microphone"): [
            "Kiểm tra lưới loa/micro, cài đặt âm thanh và kết nối cáp.",
            "Thử ghi âm và phát âm thanh ở chế độ an toàn để khoanh vùng lỗi.",
        ],
    }
    suggestions = next(
        (value for keywords, value in rules.items() if any(word in symptom for word in keywords)),
        [
            "Ghi nhận điều kiện tái hiện lỗi và kiểm tra trực quan thiết bị.",
            "Thực hiện chẩn đoán theo quy trình của nhà sản xuất; xác nhận nguyên nhân trước khi báo giá.",
        ],
    )
    return {"suggestions": suggestions, "notice": ["Gợi ý tham khảo; kỹ thuật viên cần xác minh trực tiếp."]}
