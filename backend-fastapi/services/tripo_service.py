import os
from services.meshy_service import MeshyService, MeshyServiceError


TripoServiceError = MeshyServiceError


def get_tripo_service():
    return MeshyService()
