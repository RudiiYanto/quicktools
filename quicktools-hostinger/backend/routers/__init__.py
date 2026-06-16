from fastapi import APIRouter

router = APIRouter()

# Di router inilah nanti fungsi-fungsi PDF baru akan diletakkan satu per satu
# Misalnya: router.include_router(pdf_merge_router)
